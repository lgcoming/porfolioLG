import { createSignal } from "@/lib/signal";

/**
 * Pulso que conecta la interfaz con los campos Canvas: teclear, hacer clic o enviar
 * el formulario emite uno y la red cercana responde.
 */
type Pulse = {
  /** Coordenadas de viewport (las mismas que `clientX` / `clientY`). */
  x: number;
  y: number;
  /** De 0 a 1: tamaño y empuje de la onda. */
  power: number;
};

export const pulses = createSignal<Pulse>();

/** Emite un pulso desde el centro de un elemento. */
export function emitPulseFrom(element: Element, power: number) {
  const rect = element.getBoundingClientRect();
  pulses.emit({ x: rect.left + rect.width / 2, y: rect.top + rect.height / 2, power });
}
