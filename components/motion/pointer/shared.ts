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

/** Paso de una pieza del sistema: devuelve `true` mientras le quede movimiento. */
export type PointerStep = (delta: number) => boolean;

/** Fracción que se recorre en `delta` ms al perseguir un valor con la inercia dada. */
export const follow = (delta: number, inertia: number) => 1 - Math.exp(-delta / inertia);
