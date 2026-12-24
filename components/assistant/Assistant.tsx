"use client";

import { BotMessageSquare, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Dictionary } from "@/data/dictionaries";
import type { Locale } from "@/lib/i18n";

// El chat no pesa en la página: se descarga la primera vez que alguien lo abre.
const AssistantPanel = dynamic(() => import("@/components/assistant/AssistantPanel"), { ssr: false });

type AssistantProps = {
  locale: Locale;
  /** Dirección de la portada cuando se está en otra página; vacía dentro de ella. */
  base: string;
  copy: Dictionary["assistant"];
};

/** Botón del asistente. En la portada espera a que se pase el hero para no competir con él. */
export function Assistant({ locale, base, copy }: AssistantProps) {
  const launcherRef = useRef<HTMLButtonElement>(null);
  const [visible, setVisible] = useState(Boolean(base));
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const hero = document.getElementById("hero");
    if (!hero) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(!entry.isIntersecting), { threshold: 0.35 });
    observer.observe(hero);
    return () => observer.disconnect();
  }, []);

  const close = useCallback(() => {
    setOpen(false);
    launcherRef.current?.focus();
  }, []);

  return (
    <>
      <AnimatePresence>
        {open ? <AssistantPanel key="panel" locale={locale} base={base} copy={copy} onClose={close} /> : null}
      </AnimatePresence>
      <AnimatePresence initial={false}>
        {visible || open ? (
          <motion.button
            key="launcher"
            ref={launcherRef}
            className="assistant-launcher"
            type="button"
            aria-expanded={open}
            aria-controls={open ? "assistant" : undefined}
            aria-label={open ? copy.close : copy.open}
            onClick={() => setOpen((value) => !value)}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
          >
            {open ? <X aria-hidden="true" size={20} strokeWidth={1.7} /> : (
              <BotMessageSquare aria-hidden="true" size={20} strokeWidth={1.6} />
            )}
            <span>{open ? copy.close : copy.open}</span>
          </motion.button>
        ) : null}
      </AnimatePresence>
    </>
  );
}
