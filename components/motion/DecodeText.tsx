"use client";

import { useEffect, useRef } from "react";
import { prefersReducedMotion } from "@/lib/motion/media";
import { whenCalm } from "@/lib/motion/scroll-stage";

const GLYPHS = "01<>/{}[]=+*#%&$_";
const MS_PER_CHARACTER = 26;
const SETTLE_MS = 240;
const REFRESH_MS = 34;

type DecodeTextProps = {
  text: string;
  /**
   * `view`: cada vez que entra en pantalla, en cuanto el scroll da tiempo a verlo.
   * `enter`: cuando arranca la animación de entrada del ancestro `[data-enter]`.
   * `hover`: al pasar por el enlace que lo contiene.
   */
  trigger?: "view" | "enter" | "hover";
};

/**
 * Texto técnico que se resuelve desde ruido. Pensado para la fuente monoespaciada:
 * todos los glifos miden lo mismo y no hay saltos de layout. El lector de pantalla
 * recibe siempre el texto real.
 */
export function DecodeText({ text, trigger = "view" }: DecodeTextProps) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const element = ref.current;
    // Se reescribe el nodo de texto: con `textContent` cada glifo quitaría y pondría nodos.
    const node = element?.firstChild;
    if (!element || !node || prefersReducedMotion()) return;
    let frame = 0;

    const play = () => {
      cancelAnimationFrame(frame);
      const start = performance.now();
      let lastRefresh = 0;
      const step = (now: number) => {
        const resolved = Math.floor((now - start - SETTLE_MS) / MS_PER_CHARACTER);
        if (resolved >= text.length) {
          node.nodeValue = text;
          return;
        }
        if (now - lastRefresh >= REFRESH_MS) {
          lastRefresh = now;
          node.nodeValue = Array.from(text, (character, index) => (
            index < resolved || character === " "
              ? character
              : GLYPHS[Math.floor(Math.random() * GLYPHS.length)]
          )).join("");
        }
        frame = requestAnimationFrame(step);
      };
      frame = requestAnimationFrame(step);
    };

    const stop = () => {
      cancelAnimationFrame(frame);
      node.nodeValue = text;
    };

    if (trigger === "view") {
      let forget = () => {};
      const observer = new IntersectionObserver(([entry]) => {
        forget();
        if (entry.isIntersecting) forget = whenCalm(play);
      });
      observer.observe(element);
      return () => {
        observer.disconnect();
        forget();
        stop();
      };
    }

    const [host, type] = trigger === "enter"
      ? [element.closest("[data-enter]"), "animationstart"]
      : [element.closest("a, button"), "pointerenter"];
    host?.addEventListener(type, play);
    return () => {
      host?.removeEventListener(type, play);
      stop();
    };
  }, [text, trigger]);

  return (
    <>
      <span className="sr-only">{text}</span>
      <span ref={ref} aria-hidden="true">{text}</span>
    </>
  );
}
