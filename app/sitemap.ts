import type { MetadataRoute } from "next";
import { projects } from "@/data/projects";
import { casePath, inEveryLocale, localePath, locales, type Locale } from "@/lib/i18n";

const siteUrl = "https://lgcomin.com";

/** Una página en todos sus idiomas, cada uno enlazado con los demás. */
function inAllLanguages(
  toPath: (locale: Locale) => string,
  entry: Pick<MetadataRoute.Sitemap[number], "lastModified" | "priority">,
): MetadataRoute.Sitemap {
  const languages = inEveryLocale((locale) => `${siteUrl}${toPath(locale)}`);
  return locales.map((locale) => ({
    url: languages[locale],
    changeFrequency: "monthly",
    alternates: { languages },
    ...entry,
  }));
}

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date("2026-12-24");
  return [
    ...inAllLanguages(localePath, { lastModified, priority: 1 }),
    ...projects.flatMap(({ slug }) => (
      inAllLanguages((locale) => casePath(locale, slug), { lastModified, priority: 0.7 })
    )),
  ];
}
