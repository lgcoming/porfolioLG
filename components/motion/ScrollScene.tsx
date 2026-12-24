"use client";

import { useLayoutEffect, useRef, type HTMLAttributes, type RefObject } from "react";
import { prefersReducedMotion } from "@/lib/motion/media";
import { clamp, registerScene, type SceneRange } from "@/lib/motion/scroll-stage";

/** Variables CSS que puede escribir una escena; se registran con `@property` en motion.css. */
export type SceneProperty =
  /** Entrada: 0 oculto, 1 en su sitio. */
  | "--p"
  /** Salida: 0 en su sitio, 1 fuera. La usan el hero y las capturas que avanzan por dentro. */
  | "--exit"
  /** Recorrido por el viewport: 0 abajo, 0.5 centrado, 1 arriba. */
  | "--travel";

/** Piezas de una escena que se mueven por su cuenta, a la vez o escalonadas. */
export type ScenePieces = {
  /** Selector relativo a la escena. */
  select: string;
  /** Progreso de la escena con el que arranca la primera. */
  delay?: number;
  /** Parte del recorrido en la que se reparten los arranques; el resto es lo que tarda cada una. */
  spread?: number;
};

type SceneOptions = {
  property?: SceneProperty;
  /** Elemento cuya posición marca el progreso, si no es el propio. */
  frame?: "parent";
  pieces?: ScenePieces[];
};

/** Progreso con el que una pieza queda asentada; el recorrido no tiene reposo. */
const REST: Partial<Record<SceneProperty, number>> = { "--p": 1, "--exit": 0 };

/** Escribe el progreso en un elemento solo cuando cambia y no deja rastro al asentarse. */
function createWriter(element: HTMLElement, property: SceneProperty) {
  let written = "";

  const settle = () => {
    if (!written) return;
    written = "";
    element.removeAttribute("data-scene");
    element.style.removeProperty(property);
  };

  const write = (value: number) => {
    if (value === REST[property]) {
      settle();
      return;
    }
    const next = value.toFixed(4);
    if (next === written) return;
    if (!written) element.setAttribute("data-scene", "");
    written = next;
    element.style.setProperty(property, next);
  };

  return { write, settle };
}

/**
 * Publica el progreso de scroll del elemento, y el de sus piezas, en una variable CSS.
 * Mientras algo se mueve lleva además `data-scene`, y motion.css solo aplica transformaciones
 * y capas con esa marca: sin JavaScript, con movimiento reducido o una vez asentado, el
 * contenido está completo, en su sitio y sin coste.
 */
export function useScrollScene(
  ref: RefObject<HTMLElement | null>,
  { from, to, endEdge, fromZero }: SceneRange,
  { property = "--p", frame, pieces }: SceneOptions = {},
) {
  useLayoutEffect(() => {
    const element = ref.current;
    const measured = frame === "parent" ? element?.parentElement : element;
    if (!element || !measured || prefersReducedMotion()) return;

    const scene = createWriter(element, property);
    const moving = (pieces ?? []).flatMap(({ select, delay = 0, spread = 0 }) => {
      const found = element.querySelectorAll<HTMLElement>(select);
      return Array.from(found, (piece, index) => ({
        ...createWriter(piece, property),
        start: delay + (index / found.length) * spread,
        length: 1 - delay - spread,
      }));
    });

    const unregister = registerScene(measured, { from, to, endEdge, fromZero }, (value) => {
      scene.write(value);
      moving.forEach(({ write, start, length }) => write(clamp((value - start) / length)));
    });
    return () => {
      unregister();
      scene.settle();
      moving.forEach(({ settle }) => settle());
    };
  }, [ref, from, to, endEdge, fromZero, property, frame, pieces]);
}

type ScrollSceneProps = HTMLAttributes<HTMLElement> & Partial<SceneRange> & SceneOptions & {
  as?: "div" | "dl" | "h2" | "header" | "p" | "section";
};

/** Contenedor que publica su progreso de scroll en una variable CSS. */
export function ScrollScene({
  as: Tag = "div",
  from = 0.96,
  to = 0.64,
  endEdge,
  fromZero,
  property,
  frame,
  pieces,
  ...props
}: ScrollSceneProps) {
  const ref = useRef<HTMLElement>(null);
  useScrollScene(ref, { from, to, endEdge, fromZero }, { property, frame, pieces });
  // Todas las etiquetas admitidas comparten la interfaz HTMLElement que necesita la escena.
  return <Tag ref={ref as RefObject<never>} {...props} />;
}
