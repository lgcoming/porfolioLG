/** Piezas que existen en todos los idiomas y sirven de referencia de lectura. */
const LANDMARKS = "main > section, .project-case, .service-reveal, .case-step";
/** Altura del viewport en la que se supone que está la mirada. */
const READING_LINE = 0.4;

/** Distancia al inicio del documento. `offsetTop` ignora las transformaciones de las animaciones. */
export function pageTop(element: HTMLElement) {
  let top = 0;
  let node: HTMLElement | null = element;
  while (node) {
    top += node.offsetTop;
    node = node.offsetParent as HTMLElement | null;
  }
  return top;
}

/**
 * Sigue qué pieza se está leyendo y a qué altura. `restore` la recoloca ahí mismo aunque el
 * texto anterior haya cambiado de largo, como al traducir la página.
 */
export function holdReadingPosition() {
  // Los proyectos que oculta el filtro no ocupan sitio.
  const landmarks = () => Array.from(document.querySelectorAll<HTMLElement>(LANDMARKS))
    .filter(({ offsetParent }) => offsetParent);
  const tops = landmarks().map(pageTop);
  // Cuenta el último desplazamiento de quien lee, no el recorte del navegador si la página mengua.
  let scroll = window.scrollY;
  const follow = () => {
    scroll = window.scrollY;
  };
  window.addEventListener("scroll", follow, { passive: true });

  return {
    restore() {
      const line = scroll + window.innerHeight * READING_LINE;
      const index = tops.findLastIndex((top) => top <= line);
      const element = landmarks()[index];
      if (element) window.scrollTo({ top: pageTop(element) - tops[index] + scroll, behavior: "instant" });
    },
    release: () => window.removeEventListener("scroll", follow),
  };
}
