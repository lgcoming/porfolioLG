/** Consultas de entorno usadas por la capa de movimiento. Solo se llaman en el cliente. */
export const prefersReducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Ratón o trackpad de precisión: habilita retícula, inclinación 3D y efectos magnéticos. */
export const hasFinePointer = () =>
  window.matchMedia("(hover: hover) and (pointer: fine)").matches;
