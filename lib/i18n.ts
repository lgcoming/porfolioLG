export const locales = ["es", "en"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "es";

export const hasLocale = (value: string): value is Locale =>
  (locales as readonly string[]).includes(value);

// El español conserva la raíz del dominio; el resto de idiomas cuelga de su prefijo.
export const localePath = (locale: Locale) => (locale === defaultLocale ? "/" : `/${locale}`);

/** Ficha de un proyecto. En español la dirección también está en español (ver proxy.ts). */
export const casePath = (locale: Locale, slug: string) =>
  (locale === defaultLocale ? `/proyectos/${slug}` : `/${locale}/projects/${slug}`);

/** Una misma página en todos los idiomas. */
export const inEveryLocale = (toPath: (locale: Locale) => string) =>
  Object.fromEntries(locales.map((locale) => [locale, toPath(locale)])) as Record<Locale, string>;
