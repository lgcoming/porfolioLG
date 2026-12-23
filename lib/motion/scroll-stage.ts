import { cancelFrame, frame, type FrameData } from "motion/react";
import { pageTop } from "@/lib/motion/reading-position";

/**
 * Escenario de scroll compartido.
 *
 * Un único bucle persigue `window.scrollY` con inercia y reparte el progreso (0 → 1)
 * de cada escena registrada. Así las animaciones de sección dependen del scroll en
 * ambos sentidos sin un listener ni un spring por elemento, y sin estado de React.
 */
export type SceneRange = {
  /** Altura del viewport (0 = arriba, 1 = abajo) a la que el borde superior inicia la escena. */
  from: number;
  /** Altura del viewport a la que la escena termina. */
  to: number;
  /** Borde del elemento que marca el final: el superior (por defecto) o el inferior. */
  endEdge?: "top" | "bottom";
};

type Scene = SceneRange & {
  element: HTMLElement;
  top: number;
  height: number;
  value: number;
  onProgress: (value: number) => void;
};

const SMOOTHING_MS = 110;
/** Retraso máximo de la inercia, en viewports: en un salto largo el contenido se ve pasar. */
const MAX_LAG = 0.12;
const SETTLED_PX = 0.15;

const scenes = new Set<Scene>();
const pending = new Set<Scene>();
const waiting = new Set<() => void>();

/** Scroll suavizado en px y el real, al que persigue. */
let current = 0;
let target = 0;
let viewport = 1;
let maxScroll = 1;
let running = false;
/** El scroll va tan rápido que no da tiempo a fijarse en nada. */
let rushing = false;
let resizeObserver: ResizeObserver | null = null;

export const clamp = (value: number, min = 0, max = 1) => Math.min(max, Math.max(min, value));

function measureViewport() {
  viewport = window.innerHeight;
  maxScroll = Math.max(1, document.documentElement.scrollHeight - viewport);
}

function measureScene(scene: Scene) {
  scene.top = pageTop(scene.element);
  scene.height = scene.element.offsetHeight;
}

function resolveScene(scene: Scene) {
  const start = scene.top - viewport * scene.from;
  const edge = scene.endEdge === "bottom" ? scene.top + scene.height : scene.top;
  // Al final de la página ya no queda recorrido: el cierre se adelanta para que siempre se complete.
  const end = Math.min(edge - viewport * scene.to, maxScroll);
  return clamp((current - start) / Math.max(1, end - start));
}

function renderScene(scene: Scene) {
  const value = resolveScene(scene);
  if (value === scene.value) return;
  scene.value = value;
  scene.onProgress(value);
}

function setRushing(value: boolean) {
  rushing = value;
  if (rushing) return;
  waiting.forEach((action) => action());
  waiting.clear();
}

function tick({ delta }: FrameData) {
  const eased = current + (target - current) * (1 - Math.exp(-delta / SMOOTHING_MS));
  const slack = viewport * MAX_LAG;
  current = clamp(eased, target - slack, target + slack);

  const lag = Math.abs(target - current);
  if (lag < SETTLED_PX) {
    current = target;
    running = false;
    cancelFrame(tick);
  }
  // Dos umbrales, para que una velocidad intermedia no lo haga parpadear.
  if (rushing ? lag < slack / 2 : lag >= slack) setRushing(!rushing);
  scenes.forEach(renderScene);
}

function onScroll() {
  target = window.scrollY;
  if (running) return;
  running = true;
  frame.update(tick, true);
}

function remeasure() {
  measureViewport();
  scenes.forEach(measureScene);
  scenes.forEach(renderScene);
}

function connect() {
  if (resizeObserver) return;
  measureViewport();
  target = window.scrollY;
  current = target;
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", remeasure);
  // La altura de la página cambia con las fuentes, el idioma o el ancho disponible.
  resizeObserver = new ResizeObserver(remeasure);
  resizeObserver.observe(document.body);
}

function disconnectIfIdle() {
  if (scenes.size || !resizeObserver) return;
  window.removeEventListener("scroll", onScroll);
  window.removeEventListener("resize", remeasure);
  resizeObserver.disconnect();
  resizeObserver = null;
  cancelFrame(tick);
  running = false;
  setRushing(false);
}

// Las escenas de un mismo commit se miden juntas y se pintan después: sin lecturas
// y escrituras de layout intercaladas, y antes de que el navegador pinte.
function flushPending() {
  pending.forEach(measureScene);
  pending.forEach(renderScene);
  pending.clear();
}

export function registerScene(
  element: HTMLElement,
  range: SceneRange,
  onProgress: (value: number) => void,
) {
  connect();
  const scene: Scene = { ...range, element, onProgress, top: 0, height: 0, value: -1 };
  scenes.add(scene);
  if (!pending.size) queueMicrotask(flushPending);
  pending.add(scene);

  return () => {
    scenes.delete(scene);
    pending.delete(scene);
    disconnectIfIdle();
  };
}

/**
 * Aplaza un efecto hasta que el scroll baja de velocidad; si ya va despacio, es inmediato.
 * Así los detalles que piden fijarse no se gastan mientras la página pasa volando.
 */
export function whenCalm(action: () => void) {
  if (!rushing) {
    action();
    return () => {};
  }
  waiting.add(action);
  return () => {
    waiting.delete(action);
  };
}
