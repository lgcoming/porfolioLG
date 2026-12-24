import { whenCalm } from "@/lib/motion/scroll-stage";

/** Elementos que en escritorio responden al hover. */
const FOCUSABLE = ".project-link, .service-row, .process-step, .case-next-link";

/**
 * En pantallas táctiles no hay hover: el elemento que cruza la línea central del viewport
 * recibe `data-focus` y se enciende igual que con el puntero encima.
 */
export function watchTouchFocus() {
  let forget = () => {};

  const observer = new IntersectionObserver(
    (entries) => {
      // Primero se apaga el que sale: la espera pendiente era la suya.
      entries.filter(({ isIntersecting }) => !isIntersecting).forEach(({ target }) => {
        target.removeAttribute("data-focus");
      });
      const centered = entries.find(({ isIntersecting }) => isIntersecting)?.target;
      forget();
      if (centered) forget = whenCalm(() => centered.setAttribute("data-focus", ""));
    },
    { rootMargin: "-50% 0px -50% 0px" },
  );
  document.querySelectorAll(FOCUSABLE).forEach((element) => observer.observe(element));
  return () => {
    forget();
    observer.disconnect();
  };
}
