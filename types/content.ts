import type { Locale } from "@/lib/i18n";

export type Localized<T = string> = Record<Locale, T>;

type ProjectBase = {
  /** Identifica su tarjeta, su ficha y sus capturas. */
  slug: string;
  title: string;
  /** Sin enlace si la web ya no está publicada. */
  href?: string;
  /** Producto propio, no un encargo. */
  own?: boolean;
  /** Hay capturas de su web en `public/projects/`: `<slug>-desktop.webp`, `-mobile.webp` y `-og.jpg`. */
  captured?: boolean;
  image: string;
  imageFit?: "cover" | "contain";
  imageSurface?: "dark" | "light" | "warm";
  imagePadding?: "compact" | "standard" | "generous";
  stack: readonly string[];
};

/** Proyecto tal como se guarda en `data/`, con textos por idioma. */
export type LocalizedProject = ProjectBase & {
  description: Localized;
  imageAlt?: Localized;
};

/** Proyecto ya resuelto para un idioma, listo para la tarjeta y la ficha. */
export type Project = ProjectBase & {
  description: string;
  imageAlt: string;
};

/** Ficha de un proyecto en un idioma. */
export type CaseStudy = {
  /** Qué es, en dos o tres palabras. */
  kind: string;
  challenge: string;
  solution: readonly { title: string; text: string }[];
  /** Lo que hay publicado hoy. Si no se puede comprobar, la ficha no lleva resultado. */
  outcome?: {
    text: string;
    figures: readonly { value: string; label: string }[];
  };
};

export type Service = {
  title: Localized;
  description: Localized;
  /** Invitación abierta: no propone un asunto en el formulario de contacto. */
  openEnded?: boolean;
};

export type ProcessStep = {
  title: Localized;
  description: Localized;
};

/** Texto con fragmentos destacados; cada tono tiene su propio estilo. */
export type RichText = readonly (string | { text: string; tone: "strong" | "code" | "ai" | "security" })[];
