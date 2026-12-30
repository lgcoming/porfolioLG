import type { ReactNode } from "react";
import { Assistant } from "@/components/assistant/Assistant";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { InteractionLayer } from "@/components/motion/InteractionLayer";
import { BackToTop } from "@/components/ui/BackToTop";
import { getDictionary } from "@/data/dictionaries";
import { isAssistantEnabled } from "@/lib/assistant/enabled";
import { localePath, type Locale } from "@/lib/i18n";

type PageShellProps = {
  locale: Locale;
  /** Dirección de esta misma página en cada idioma. */
  paths: Record<Locale, string>;
  structuredData: object;
  children: ReactNode;
};

/**
 * Lo que rodea al contenido en todas las páginas. Va en cada página y no en el layout para que
 * cabecera e interacciones se enganchen de nuevo a los elementos de la que se acaba de abrir.
 */
export function PageShell({ locale, paths, structuredData, children }: PageShellProps) {
  const dictionary = getDictionary(locale);
  const home = localePath(locale);
  const base = paths[locale] === home ? "" : home;

  return (
    <>
      <a className="skip-link" href="#main-content">
        {dictionary.skipLink}
      </a>
      <Navbar locale={locale} copy={dictionary.nav} base={base} paths={paths} />
      <main id="main-content">{children}</main>
      <Footer copy={dictionary.footer} base={base} hasAssistant={isAssistantEnabled()} />
      <BackToTop label={dictionary.backToTop} />
      {isAssistantEnabled() ? <Assistant locale={locale} base={base} copy={dictionary.assistant} /> : null}
      <InteractionLayer />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }}
      />
    </>
  );
}
