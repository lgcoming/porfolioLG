/** Piezas que existen en todos los idiomas y sirven de referencia de lectura. */
const LANDMARKS = "main > section, .project-case, .service-reveal";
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
 * Recuerda qué pieza se está leyendo y a qué altura. La función que devuelve la recoloca
 * ahí mismo aunque el texto anterior haya cambiado de largo, como al traducir la página.
 */
export function holdReadingPosition() {
  // Los proyectos que oculta el filtro no ocupan sitio.
  const landmarks = () => Array.from(document.querySelectorAll<HTMLElement>(LANDMARKS))
    .filter(({ offsetParent }) => offsetParent);
  const line = window.scrollY + window.innerHeight * READING_LINE;
  const tops = landmarks().map(pageTop);
  const index = tops.findLastIndex((top) => top <= line);
  const offset = tops[index] - window.scrollY;

  return () => {
    const element = landmarks()[index];
    if (element) window.scrollTo({ top: pageTop(element) - offset, behavior: "instant" });
  };
}
