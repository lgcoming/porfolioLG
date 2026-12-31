"use client";

import { useEffect, useRef } from "react";
import { createLens } from "@/components/motion/pointer/lens";
import { createReticle } from "@/components/motion/pointer/reticle";
import type { PointerState } from "@/components/motion/pointer/shared";
import { createSurfaces } from "@/components/motion/pointer/surfaces";
import { watchTouchFocus } from "@/components/motion/pointer/touch-focus";
import { watchAmbient } from "@/lib/motion/ambient";
import { hasFinePointer, prefersReducedMotion } from "@/lib/motion/media";

const MAX_DELTA_MS = 48;
/** Margen para seguir encuadrando un elemento mientras termina su propia transición. */
const LINGER_MS = 700;

/**
 * Capa de interacción de toda la página. Con ratón o trackpad monta la retícula, la
 * lente y las superficies reactivas en un único bucle que duerme en cuanto todo está
 * quieto; en táctil resalta lo que pasa por el centro de la pantalla. En ambos casos
 * duerme los adornos que no se ven.
 */
export function InteractionLayer() {
  const layerRef = useRef<HTMLDivElement>(null);

  useEffect(() => watchAmbient(), []);

  useEffect(() => {
    const layer = layerRef.current;
    if (!layer) return;
    if (!hasFinePointer()) return watchTouchFocus();
    if (prefersReducedMotion()) return;

    const pointer: PointerState = { x: 0, y: 0, inside: false, pressed: false, target: null };
    const steps = [createReticle(layer, pointer), createSurfaces(pointer), createLens(pointer)];
    let frame = 0;
    let last = 0;
    let awakeUntil = 0;

    const loop = (now: number) => {
      const delta = Math.min(now - last, MAX_DELTA_MS);
      last = now;
      steps.forEach((step) => step.measure());
      // Todas las piezas avanzan en cada fotograma, aunque alguna ya haya terminado.
      const moving = steps.map((step) => step.advance(delta)).some(Boolean);
      frame = moving || now < awakeUntil ? requestAnimationFrame(loop) : 0;
    };
    const wake = (linger = 0) => {
      awakeUntil = Math.max(awakeUntil, performance.now() + linger);
      if (frame) return;
      last = performance.now() - 8;
      frame = requestAnimationFrame(loop);
    };

    const onMove = (event: PointerEvent) => {
      pointer.x = event.clientX;
      pointer.y = event.clientY;
      pointer.inside = true;
      wake();
    };
    // El navegador también lo emite cuando el scroll cambia lo que hay bajo el puntero.
    const onOver = (event: PointerEvent) => {
      pointer.target = event.target as Element;
      wake(LINGER_MS);
    };
    const onLeave = () => {
      pointer.inside = false;
      pointer.pressed = false;
      wake();
    };
    const onPress = () => {
      pointer.pressed = true;
      wake(LINGER_MS);
    };
    const onRelease = () => {
      pointer.pressed = false;
      wake(LINGER_MS);
    };
    const onScroll = () => {
      if (pointer.inside) wake(LINGER_MS);
    };

    const root = document.documentElement;
    document.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerover", onOver, { passive: true });
    document.addEventListener("pointerdown", onPress, { passive: true });
    document.addEventListener("pointerup", onRelease, { passive: true });
    document.addEventListener("pointercancel", onRelease, { passive: true });
    root.addEventListener("pointerleave", onLeave);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerover", onOver);
      document.removeEventListener("pointerdown", onPress);
      document.removeEventListener("pointerup", onRelease);
      document.removeEventListener("pointercancel", onRelease);
      root.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <div ref={layerRef} className="reticle" data-state="hidden" aria-hidden="true">
      <span className="reticle-corner" />
      <span className="reticle-corner" />
      <span className="reticle-corner" />
      <span className="reticle-corner" />
      <span className="reticle-label" />
    </div>
  );
}
