import { prefersReducedMotion } from "@/lib/motion/media";
import { remeasureScenes, replayScene } from "@/lib/motion/scroll-stage";

const LEAVE_MS = 150;
const SLIDE_MS = 560;
const STAGGER_MS = 80;

const isOnScreen = ({ top, bottom, height }: DOMRect) => height > 0 && bottom > 0 && top < window.innerHeight;

/** Apaga las piezas que van a salir. Solo espera por las que están a la vista. */
export async function dismissPieces(elements: HTMLElement[]) {
  if (prefersReducedMotion()) return;
  const visible = elements.filter((element) => isOnScreen(element.getBoundingClientRect()));
  await Promise.allSettled(visible.map((element) => element.animate(
    { opacity: 0, scale: 0.97 },
    { duration: LEAVE_MS, easing: "ease-in", fill: "forwards" },
  ).finished));
}

/**
 * Recuerda dónde está cada pieza. La función que devuelve se llama con la nueva colocación
 * ya aplicada y antes de pintar: desliza hasta su sitio las que se veían y repite la entrada
 * con el scroll (la primera escena de su interior) en las que acaban de llegar.
 */
export function holdPieces(elements: HTMLElement[]) {
  // Con su opacidad, por si alguna se estaba apagando y al final se queda.
  const before = elements.map((element) => ({
    box: element.getBoundingClientRect(),
    opacity: getComputedStyle(element).opacity,
  }));

  return () => {
    elements.forEach((element) => element.getAnimations().forEach((animation) => animation.cancel()));
    remeasureScenes();
    // La página cambia de alto sin que se mueva el scroll, y la barra de progreso solo mide con él.
    window.dispatchEvent(new Event("scroll"));
    if (prefersReducedMotion()) return;

    const after = elements.map((element) => element.getBoundingClientRect());
    let arrivals = 0;
    elements.forEach((element, index) => {
      const { box: from, opacity } = before[index];
      const to = after[index];
      if (!to.height) return;
      if (isOnScreen(from)) {
        element.animate(
          [
            { opacity, transform: `translate(${from.left - to.left}px, ${from.top - to.top}px)` },
            { opacity: 1, transform: "none" },
          ],
          { duration: SLIDE_MS, easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
        );
      } else if (isOnScreen(to) && element.firstElementChild) {
        replayScene(element.firstElementChild, arrivals * STAGGER_MS);
        arrivals += 1;
      }
    });
  };
}
