"use client";

import { useEffect, useLayoutEffect, useRef, type ReactNode } from "react";
import { isTranslating } from "@/lib/motion/translation";
import { keepFilterFor } from "@/lib/project-filter";

type CaseArrivalProps = {
  /** Filtros de la portada en los que aparece el proyecto. */
  filters: string[];
  children: ReactNode;
};

/** Presentación de la ficha: decide si se anima y prepara la vuelta a la rejilla de proyectos. */
export function CaseArrival({ filters, children }: CaseArrivalProps) {
  const ref = useRef<HTMLElement>(null);

  // Antes de pintar: quien traduce la página ya la ha visto entrar.
  useLayoutEffect(() => {
    if (isTranslating()) ref.current?.setAttribute("data-still", "");
  }, []);

  useEffect(() => keepFilterFor(filters), [filters]);

  return (
    <section ref={ref} className="case-hero" aria-labelledby="case-title">
      {children}
    </section>
  );
}
