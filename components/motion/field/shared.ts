/** Estado que el motor comparte con cada capa del campo en cada fotograma. */
export type FieldFrame = {
  context: CanvasRenderingContext2D;
  width: number;
  height: number;
  /** Reloj de animación en ms. */
  time: number;
  /** Tiempo desde el fotograma anterior en ms: todo el movimiento depende de él y no de los Hz. */
  delta: number;
  mobile: boolean;
  /** Movimiento reducido: solo queda la deriva tranquila de la red. */
  calm: boolean;
  /** Puntero suavizado en coordenadas del canvas; `presence` lo funde al entrar y salir. */
  pointer: { x: number; y: number; presence: number };
  /** Progreso de salida de la sección (0 visible, 1 fuera por arriba). */
  scrollProgress: number;
  /** Velocidad de scroll en px/ms. */
  scrollVelocity: number;
};

export type Hue = "green" | "cyan";

const RGB: Record<Hue, string> = { green: "0, 255, 102", cyan: "0, 217, 255" };
const ALPHA_STEPS = 24;

// Los colores se generan una vez: crear cadenas rgba por enlace y fotograma sale caro.
const palette: Record<Hue, string[]> = {
  green: Array.from({ length: ALPHA_STEPS + 1 }, (_, step) => `rgba(${RGB.green}, ${step / ALPHA_STEPS})`),
  cyan: Array.from({ length: ALPHA_STEPS + 1 }, (_, step) => `rgba(${RGB.cyan}, ${step / ALPHA_STEPS})`),
};

export const alphaStep = (alpha: number) =>
  Math.max(0, Math.min(ALPHA_STEPS, Math.round(alpha * ALPHA_STEPS)));

export const tint = (hue: Hue, alpha: number) => palette[hue][alphaStep(alpha)];

export const ALPHA_BUCKETS = ALPHA_STEPS + 1;
export const tintStep = (hue: Hue, step: number) => palette[hue][step];

export const clamp = (value: number, min = 0, max = 1) => Math.min(max, Math.max(min, value));
export const smooth = (value: number) => value * value * (3 - 2 * value);
export const between = (min: number, max: number) => min + Math.random() * (max - min);
