"use client";

import { ArrowUp, ArrowUpRight } from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { useAssistant } from "@/components/assistant/use-assistant";
import { ContactLink } from "@/components/ui/ContactLink";
import type { Dictionary } from "@/data/dictionaries";
import { MAX_QUESTION_LENGTH } from "@/lib/assistant/conversation";
import type { Locale } from "@/lib/i18n";
import { hasFinePointer, prefersReducedMotion } from "@/lib/motion/media";

type AssistantPanelProps = {
  locale: Locale;
  base: string;
  copy: Dictionary["assistant"];
  onClose: () => void;
};

const HIDDEN = { opacity: 0, clipPath: "inset(100% 0 0 0)" };

export default function AssistantPanel({ locale, base, copy, onClose }: AssistantPanelProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const logRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [draft, setDraft] = useState("");
  const { turns, writing, failure, ask } = useAssistant(locale);
  const last = turns.at(-1);

  // En táctil no se enfoca el campo: abriría el teclado encima de la conversación.
  const takeFocus = () => {
    const target = hasFinePointer() ? inputRef.current : panelRef.current;
    target?.focus({ preventScroll: true });
  };

  useEffect(takeFocus, []);

  // La conversación baja sola con lo último que se escribe.
  useEffect(() => {
    logRef.current?.scrollTo({ top: logRef.current.scrollHeight });
  }, [turns, writing, failure]);

  const send = (question: string) => {
    if (!question || writing) return;
    setDraft("");
    // La sugerencia pulsada desaparece y se llevaría el foco con ella.
    takeFocus();
    void ask(question);
  };

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    send(draft.trim());
  };

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === "Escape") onClose();
  };

  return (
    <motion.div
      ref={panelRef}
      id="assistant"
      className="assistant-panel"
      role="dialog"
      aria-labelledby="assistant-title"
      tabIndex={-1}
      onKeyDown={onKeyDown}
      initial={prefersReducedMotion() ? false : HIDDEN}
      animate={{ opacity: 1, clipPath: "inset(0% 0 0 0)" }}
      exit={prefersReducedMotion() ? undefined : HIDDEN}
      transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="assistant-header">
        <h2 id="assistant-title">{copy.title}</h2>
        <ContactLink className="assistant-contact" base={base} onClickCapture={onClose}>
          {copy.contact} <ArrowUpRight aria-hidden="true" size={14} strokeWidth={1.7} />
        </ContactLink>
      </div>

      <div className="assistant-log" ref={logRef} tabIndex={0} role="group" aria-label={copy.log}>
        <p className="assistant-answer">{copy.greeting}</p>
        {[...turns, ...(writing ? [writing] : [])].map((turn, index) => (
          <div className="assistant-turn" key={index}>
            <p className="assistant-question"><span className="sr-only">{copy.you}: </span>{turn.question}</p>
            {turn.answer ? <p className="assistant-answer">{turn.answer}</p> : (
              <p className="assistant-thinking">{copy.thinking}</p>
            )}
          </div>
        ))}
        {failure ? <p className="assistant-failure" role="alert">{copy.failures[failure]}</p> : null}
        {turns.length || writing ? null : (
          <ul className="assistant-suggestions">
            {copy.suggestions.map((suggestion) => (
              <li key={suggestion}>
                <button type="button" onClick={() => send(suggestion)}>{suggestion}</button>
              </li>
            ))}
          </ul>
        )}
      </div>
      {/* El lector de pantalla recibe cada respuesta entera, no trozo a trozo. */}
      <p className="sr-only" aria-live="polite">{writing ? copy.thinking : last?.answer}</p>

      <form className="assistant-form" onSubmit={onSubmit}>
        <input
          ref={inputRef}
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          maxLength={MAX_QUESTION_LENGTH}
          aria-label={copy.input}
          placeholder={copy.placeholder}
          autoComplete="off"
          enterKeyHint="send"
        />
        <button type="submit" aria-label={copy.send} disabled={!draft.trim() || Boolean(writing)}>
          <ArrowUp aria-hidden="true" size={18} strokeWidth={1.8} />
        </button>
      </form>
      <p className="assistant-note">{copy.note}</p>
    </motion.div>
  );
}
