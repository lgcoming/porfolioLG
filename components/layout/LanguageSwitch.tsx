"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { localePath, locales, type Locale } from "@/lib/i18n";
import { prefersReducedMotion } from "@/lib/motion/media";
import { holdReadingPosition } from "@/lib/motion/reading-position";

type LanguageSwitchProps = {
  locale: Locale;
  label: string;
  switchLabel: string;
};

/** Espera máxima a la página traducida; si tarda más, el cambio se ve sin barrido. */
const MAX_WAIT_MS = 600;

/** Se resuelve en cuanto React monta la página en el otro idioma. */
function untilTranslated() {
  return new Promise<void>((resolve) => {
    const observer = new MutationObserver(() => done());
    const timer = window.setTimeout(() => done(), MAX_WAIT_MS);
    const done = () => {
      observer.disconnect();
      window.clearTimeout(timer);
      resolve();
    };
    observer.observe(document.documentElement, { attributeFilter: ["lang"] });
  });
}

/**
 * Alterna entre idiomas sin mover de sitio lo que se está leyendo. Donde el navegador lo
 * admite, un barrido de arriba abajo descubre la página traducida.
 */
export function LanguageSwitch({ locale, label, switchLabel }: LanguageSwitchProps) {
  const router = useRouter();

  return (
    <div className="lang-switch" role="group" aria-label={label}>
      {locales.map((option) => {
        const active = option === locale;
        const href = localePath(option);
        return (
          <Link
            key={option}
            href={href}
            scroll={false}
            hrefLang={option}
            lang={option}
            data-active={active}
            aria-current={active ? "page" : undefined}
            aria-label={active ? undefined : switchLabel}
            onNavigate={(event) => {
              if (active) return;
              const restorePosition = holdReadingPosition();
              if (!("startViewTransition" in document) || prefersReducedMotion()) {
                void untilTranslated().then(restorePosition);
                return;
              }
              event.preventDefault();
              document.startViewTransition(() => {
                router.push(href, { scroll: false });
                return untilTranslated().then(restorePosition);
              });
            }}
          >
            {option.toUpperCase()}
          </Link>
        );
      })}
      <span className="lang-scan" aria-hidden="true" />
    </div>
  );
}
