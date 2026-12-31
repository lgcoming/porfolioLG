/** Puntero de precisión tal como lo ven la retícula, la lente y las superficies. */
export type PointerState = {
  x: number;
  y: number;
  /** El puntero está dentro de la ventana. */
  inside: boolean;
  pressed: boolean;
  /** Elemento bajo el puntero. */
  target: Element | null;
};

/**
 * Pieza del sistema. Todas miden antes de que ninguna escriba, para que el navegador calcule
 * las posiciones una sola vez por fotograma.
 */
export type PointerStep = {
  measure: () => void;
  /** Avanza y pinta; devuelve `true` mientras le quede movimiento. */
  advance: (delta: number) => boolean;
};

/** Fracción que se recorre en `delta` ms al perseguir un valor con la inercia dada. */
export const follow = (delta: number, inertia: number) => 1 - Math.exp(-delta / inertia);
