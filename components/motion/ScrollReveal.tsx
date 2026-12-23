"use client";

import { useRef, type CSSProperties, type ReactNode } from "react";
import { useScrollScene, type ScenePieces } from "@/components/motion/ScrollScene";

type ScrollRevealProps = {
  children: ReactNode;
  className?: string;
  /** Lado desde el que entra en la variante `slide`: -1 izquierda, 1 derecha. */
  direction?: 1 | -1;
  variant?: "lift" | "slide" | "scale";
  /** Retraso como fracción del viewport, para escalonar elementos vecinos. */
  delay?: number;
  /** Partes del contenido que además se animan por su cuenta. */
  pieces?: ScenePieces[];
};

/** Entrada ligada al scroll. El aspecto de cada variante vive en motion.css. */
export function ScrollReveal({
  children,
  className,
  direction = 1,
  variant = "lift",
  delay = 0,
  pieces,
}: ScrollRevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  useScrollScene(ref, { from: 0.95 - delay, to: 0.66 - delay }, { pieces });

  return (
    <div
      ref={ref}
      className={["scroll-reveal", className].filter(Boolean).join(" ")}
      data-reveal-variant={variant}
      style={{ "--dir": direction } as CSSProperties}
    >
      {children}
    </div>
  );
}
