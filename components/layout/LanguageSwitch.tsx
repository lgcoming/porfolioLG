"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useLayoutEffect } from "react";
import { locales, type Locale } from "@/lib/i18n";
import { prefersReducedMotion } from "@/lib/motion/media";
import { finishTranslation, startTranslation } from "@/lib/motion/translation";

type LanguageSwitchProps = {
  locale: Locale;
  /** Dirección de esta misma página en cada idioma. */
  paths: Record<Locale, string>;
  label: string;
  switchLabel: string;
};

/** Distingue este cambio de una navegación: motion.css le da su barrido y SharedMedia se aparta. */
const TRANSITION = ["lang"];
/** Lo más que la pantalla espera, quieta, a la página traducida. Si tarda más, llega sin barrido. */
const MAX_WAIT_MS = 600;

const canSweep = () =>
  CSS.supports("selector(:active-view-transition-type(lang))") && !prefersReducedMotion();

const longestWait = () => new Promise<void>((resolve) => {
  window.setTimeout(resolve, MAX_WAIT_MS);
});

/**
 * Alterna entre idiomas sin mover de sitio lo que se está leyendo. Donde el navegador lo
 * admite, un barrido de arriba abajo descubre la página traducida.
 */
export function LanguageSwitch({ locale, paths, label, switchLabel }: LanguageSwitchProps) {
  const router = useRouter();
  const here = paths[locale];

  // Antes de pintar: si se llega aquí al cambiar de idioma, la lectura sigue donde estaba.
  useLayoutEffect(() => finishTranslation(here), [here]);

  return (
    <div className="lang-switch" role="group" aria-label={label}>
      {locales.map((option) => {
        const active = option === locale;
        return (
          <Link
            key={option}
            href={paths[option]}
            scroll={false}
            transitionTypes={TRANSITION}
            hrefLang={option}
            lang={option}
            data-active={active}
            aria-current={active ? "page" : undefined}
            aria-label={active ? undefined : switchLabel}
            onNavigate={(event) => {
              if (active) return;
              const translated = startTranslation(paths[option]);
              if (!canSweep()) return;
              event.preventDefault();
              document.startViewTransition({
                types: TRANSITION,
                update: () => {
                  router.push(paths[option], { scroll: false, transitionTypes: TRANSITION });
                  return Promise.race([translated, longestWait()]);
                },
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
