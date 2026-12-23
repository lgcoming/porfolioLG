import { createNetwork } from "@/components/motion/field/network";
import { drawOrbits } from "@/components/motion/field/orbits";
import { clamp, type FieldFrame } from "@/components/motion/field/shared";
import { createSky } from "@/components/motion/field/sky";
import { hasFinePointer, prefersReducedMotion } from "@/lib/motion/media";
import { pulses } from "@/lib/motion/pulse";

export type FieldOptions = {
  density: number;
  /** Añade el cielo estrellado del hero. */
  stars: boolean;
  /** Enciende la red desde el centro. */
  ignite: boolean;
};

const MAX_DELTA_MS = 48;
const POINTER_GLOW = 190;

/**
 * Orquesta el campo ambiental Canvas 2D: tamaño, entrada de puntero, scroll, pulsos y
 * bucle. Se pausa fuera del viewport o de la pestaña y limita el DPR. Devuelve la limpieza.
 */
export function createField(canvas: HTMLCanvasElement, { density, stars, ignite }: FieldOptions) {
  const host = canvas.parentElement;
  const context = canvas.getContext("2d");
  if (!host || !context) return () => {};

  const section = host.parentElement ?? host;
  const mobile = window.matchMedia("(max-width: 767px)").matches;
  const finePointer = hasFinePointer();
  const calm = prefersReducedMotion();
  const network = createNetwork({ density, mobile });
  const sky = stars ? createSky({ mobile }) : null;

  const pointerTarget = { x: 0, y: 0, active: false };
  const state: FieldFrame = {
    context,
    width: 0,
    height: 0,
    time: 0,
    delta: 16,
    mobile,
    calm,
    pointer: { x: 0, y: 0, presence: 0 },
    scrollProgress: 0,
    scrollVelocity: 0,
  };
  let frame = 0;
  let last = 0;
  let visible = true;
  let lastScrollY = window.scrollY;

  const toField = (clientX: number, clientY: number) => {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((clientX - rect.left) / (rect.width || 1)) * state.width,
      y: ((clientY - rect.top) / (rect.height || 1)) * state.height,
    };
  };

  const drawPointerGlow = () => {
    const { x, y, presence } = state.pointer;
    if (presence < 0.02) return;
    const gradient = context.createRadialGradient(x, y, 0, x, y, POINTER_GLOW);
    gradient.addColorStop(0, `rgba(0, 255, 102, ${0.13 * presence})`);
    gradient.addColorStop(0.38, `rgba(0, 217, 255, ${0.055 * presence})`);
    gradient.addColorStop(1, "rgba(0, 0, 0, 0)");
    context.fillStyle = gradient;
    context.fillRect(x - POINTER_GLOW, y - POINTER_GLOW, POINTER_GLOW * 2, POINTER_GLOW * 2);
  };

  const render = () => {
    context.clearRect(0, 0, state.width, state.height);
    sky?.draw(state);
    drawOrbits(state);
    drawPointerGlow();
    network.draw(state);
  };

  const loop = (now: number) => {
    frame = 0;
    state.delta = last ? Math.min(now - last, MAX_DELTA_MS) : 16;
    state.time = now;
    last = now;

    const { pointer } = state;
    const follow = 1 - Math.exp(-state.delta / 60);
    pointer.x += (pointerTarget.x - pointer.x) * follow;
    pointer.y += (pointerTarget.y - pointer.y) * follow;
    pointer.presence += (Number(pointerTarget.active) - pointer.presence) * (1 - Math.exp(-state.delta / 180));
    state.scrollVelocity *= Math.exp(-state.delta / 90);

    network.update(state);
    render();
    start();
  };

  const start = () => {
    if (frame || !visible || document.hidden) return;
    frame = requestAnimationFrame(loop);
  };

  const stop = () => {
    cancelAnimationFrame(frame);
    frame = 0;
    last = 0;
  };

  const resize = () => {
    const width = host.clientWidth;
    const height = host.clientHeight;
    if (!width || !height || (width === state.width && height === state.height)) return;
    const dpr = Math.min(window.devicePixelRatio || 1, mobile ? 1.4 : 1.6);
    state.width = width;
    state.height = height;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    context.setTransform(dpr, 0, 0, dpr, 0, 0);
    network.resize(width, height);
    sky?.resize(width, height, dpr);
    // Cambiar el tamaño borra el canvas: se repinta en el mismo fotograma para no parpadear.
    render();
  };

  const onPointerMove = (event: PointerEvent) => {
    if (event.pointerType !== "mouse") return;
    const point = toField(event.clientX, event.clientY);
    if (!pointerTarget.active && state.pointer.presence < 0.05) Object.assign(state.pointer, point);
    Object.assign(pointerTarget, point, { active: true });
  };

  const onPointerLeave = () => {
    pointerTarget.active = false;
  };

  const addRipple = (clientX: number, clientY: number, power: number) => {
    if (calm || !visible) return;
    const point = toField(clientX, clientY);
    const margin = 80;
    if (point.x < -margin || point.x > state.width + margin) return;
    if (point.y < -margin || point.y > state.height + margin) return;
    network.ripple(point.x, point.y, power);
  };

  const onClick = (event: MouseEvent) => {
    // Los clics de teclado no traen coordenadas.
    if (event.clientX || event.clientY) addRipple(event.clientX, event.clientY, 1);
  };

  const onScroll = () => {
    const delta = window.scrollY - lastScrollY;
    lastScrollY = window.scrollY;
    if (!visible) return;
    const rect = section.getBoundingClientRect();
    state.scrollProgress = clamp(-rect.top / Math.max(1, rect.height));
    state.scrollVelocity = clamp(state.scrollVelocity * 0.6 + (delta / Math.max(8, state.delta)) * 0.4, -5, 5);
    if (Math.abs(delta) > 0.1 && Math.abs(delta) < 400) network.nudge(delta);
  };

  const onVisibility = () => (document.hidden ? stop() : start());

  const resizeObserver = new ResizeObserver(resize);
  const intersectionObserver = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) {
      onScroll();
      start();
    } else {
      stop();
    }
  });

  const releasePulse = pulses.subscribe(({ x, y, power }) => addRipple(x, y, power));
  resizeObserver.observe(host);
  intersectionObserver.observe(canvas);
  if (finePointer) {
    section.addEventListener("pointermove", onPointerMove, { passive: true });
    section.addEventListener("pointerleave", onPointerLeave);
  }
  section.addEventListener("click", onClick);
  window.addEventListener("scroll", onScroll, { passive: true });
  document.addEventListener("visibilitychange", onVisibility);

  resize();
  if (ignite && !calm) network.ignite(performance.now(), state.width / 2, state.height * 0.45);
  start();

  return () => {
    stop();
    releasePulse();
    resizeObserver.disconnect();
    intersectionObserver.disconnect();
    section.removeEventListener("pointermove", onPointerMove);
    section.removeEventListener("pointerleave", onPointerLeave);
    section.removeEventListener("click", onClick);
    window.removeEventListener("scroll", onScroll);
    document.removeEventListener("visibilitychange", onVisibility);
  };
}
