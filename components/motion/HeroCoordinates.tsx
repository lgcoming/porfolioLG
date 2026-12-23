"use client";

import { useEffect, useRef } from "react";
import { hasFinePointer, prefersReducedMotion } from "@/lib/motion/media";

const LATITUDE = 41.3874;
const LONGITUDE = 2.1686;
/** Grados que recorre la lectura de un borde a otro del hero. */
const RANGE = 0.024;

const formatLatitude = (value: number) => `${value.toFixed(4)}° N`;
const formatLongitude = (value: number) => `${value.toFixed(4).padStart(7, "0")}° E`;

/** Coordenadas del hero: siguen al puntero como la lectura de un instrumento. */
export function HeroCoordinates() {
  const latitudeRef = useRef<HTMLSpanElement>(null);
  const longitudeRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const section = latitudeRef.current?.closest("section");
    if (!section || !hasFinePointer() || prefersReducedMotion()) return;
    let frame = 0;
    let x = 0.5;
    let y = 0.5;

    const render = () => {
      frame = 0;
      if (latitudeRef.current) latitudeRef.current.textContent = formatLatitude(LATITUDE + (0.5 - y) * RANGE);
      if (longitudeRef.current) longitudeRef.current.textContent = formatLongitude(LONGITUDE + (x - 0.5) * RANGE);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(render);
    };
    const onMove = (event: PointerEvent) => {
      x = event.clientX / window.innerWidth;
      y = event.clientY / window.innerHeight;
      schedule();
    };
    const onLeave = () => {
      x = 0.5;
      y = 0.5;
      schedule();
    };

    section.addEventListener("pointermove", onMove, { passive: true });
    section.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(frame);
      section.removeEventListener("pointermove", onMove);
      section.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <>
      <span ref={latitudeRef} className="hero-coordinate hero-coordinate-left" aria-hidden="true">
        {formatLatitude(LATITUDE)}
      </span>
      <span ref={longitudeRef} className="hero-coordinate hero-coordinate-right" aria-hidden="true">
        {formatLongitude(LONGITUDE)}
      </span>
    </>
  );
}
