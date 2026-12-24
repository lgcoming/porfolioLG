import { ViewTransition, type ReactNode } from "react";

/** El cambio de idioma tiene su propio barrido: ahí la imagen no viaja. */
const SHARE = { default: "case-media", lang: "none" };

/**
 * Une la imagen de un proyecto entre su tarjeta y su ficha: al navegar, el navegador la lleva
 * de un sitio al otro. El recorrido vive en motion.css.
 */
export function SharedMedia({ slug, children }: { slug: string; children: ReactNode }) {
  return (
    <ViewTransition name={`case-${slug}`} share={SHARE} default="none">
      {children}
    </ViewTransition>
  );
}
