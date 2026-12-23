"use client";

import { useEffect, useRef } from "react";
import { createField } from "@/components/motion/field/create-field";
import { isIntroSeen } from "@/lib/motion/intro";

type HeroFieldProps = {
  density?: number;
  stars?: boolean;
  /** La red se enciende desde el centro con la presentación. */
  ignite?: boolean;
};

/** Campo ambiental Canvas 2D de las secciones hero y contacto. */
export function HeroField({ density = 1, stars = false, ignite = false }: HeroFieldProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    return createField(canvas, { density, stars, ignite: ignite && !isIntroSeen() });
  }, [density, stars, ignite]);

  return <canvas ref={canvasRef} className="hero-field" aria-hidden="true" />;
}
