"use client";

import { useEffect, useRef } from "react";
import { backdrops } from "@/components/motion/field/backdrop";

type PaintedLayerProps = { className: string; backdrop: keyof typeof backdrops };

/**
 * Capa fija del hero. Al dejarlo atrás, recalcular sus degradados y máscaras en cada fotograma
 * sale caro: se dibuja una vez en un lienzo y el navegador solo mueve la imagen. Hasta entonces,
 * o sin JavaScript, la pinta el CSS de su clase, que se retira con `data-painted`.
 */
export function PaintedLayer({ className, backdrop }: PaintedLayerProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const layer = canvas?.parentElement;
    if (!canvas || !layer) return;
    let width = 0;
    let height = 0;

    const observer = new ResizeObserver(() => {
      const { offsetWidth, offsetHeight } = layer;
      if (!offsetWidth || !offsetHeight || (offsetWidth === width && offsetHeight === height)) return;
      width = offsetWidth;
      height = offsetHeight;
      const dpr = window.devicePixelRatio || 1;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      const context = canvas.getContext("2d");
      if (context) {
        context.scale(dpr, dpr);
        backdrops[backdrop](context, { width, height, cell: Number.parseFloat(getComputedStyle(layer).backgroundSize) });
      }
      layer.toggleAttribute("data-painted", Boolean(context));
    });
    observer.observe(layer);
    return () => observer.disconnect();
  }, [backdrop]);

  return <div className={className} aria-hidden="true"><canvas ref={canvasRef} /></div>;
}
