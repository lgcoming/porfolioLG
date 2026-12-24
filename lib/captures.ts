import type { Project } from "@/types/content";

/** Ancho de la ventana que abre la ficha. */
const OPENING_SIZES = "(max-width: 1440px) 92vw, 1290px";

/** Capturas de la web de un proyecto (`public/projects/`): lo que se ve y algo más de scroll. */
const captures = {
  desktop: { width: 1440, height: 2400, sizes: OPENING_SIZES },
  mobile: { width: 390, height: 2600, sizes: "320px" },
} as const;

export type CaptureKind = keyof typeof captures;

export const captureOf = (slug: string, kind: CaptureKind) => ({
  src: `/projects/${slug}-${kind}.webp`,
  ...captures[kind],
});

/** Imagen con la que abre la ficha: la captura de la web o, si no hay, la de su tarjeta. */
export const openingOf = (project: Project) => project.captured
  ? captureOf(project.slug, "desktop")
  : { src: project.image, sizes: OPENING_SIZES, fill: true };
