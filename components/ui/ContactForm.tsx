"use client";

import { ArrowUpRight, LoaderCircle } from "lucide-react";
import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { ContactField } from "@/components/ui/ContactField";
import type { Dictionary } from "@/data/dictionaries";
import { createContactSchema } from "@/lib/contact-schema";
import { subjectRequests } from "@/lib/contact-subject";
import type { Locale } from "@/lib/i18n";
import { prefersReducedMotion } from "@/lib/motion/media";
import { emitPulseFrom, pulses } from "@/lib/motion/pulse";

const FIELDS = ["email", "subject", "message"] as const;
type Field = (typeof FIELDS)[number];
type FieldErrors = Partial<Record<Field, string>>;
type FormStatus = {
  type: "idle" | "loading" | "success" | "error";
  message: string;
};

type ContactFormProps = {
  locale: Locale;
  copy: Dictionary["contact"]["form"];
};

// El asunto propuesto espera a que el scroll llegue al formulario antes de escribirse.
const SUBJECT_DELAY_MS = 650;
const SUBJECT_KEY_MS = 24;

const isField = (name: string): name is Field => (FIELDS as readonly string[]).includes(name);

export function ContactForm({ locale, copy }: ContactFormProps) {
  const formRef = useRef<HTMLFormElement>(null);
  const startedAtRef = useRef<number | null>(null);
  const schema = useMemo(() => createContactSchema(locale), [locale]);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [status, setStatus] = useState<FormStatus>({ type: "idle", message: "" });

  useEffect(() => {
    startedAtRef.current = Date.now();
  }, []);

  // Al llegar desde un servicio, su nombre se escribe en el asunto sin pisar lo que haya escrito la persona.
  useEffect(() => {
    let timer = 0;
    let proposed = "";
    const unsubscribe = subjectRequests.subscribe((subject) => {
      const input = formRef.current?.elements.namedItem("subject");
      if (!(input instanceof HTMLInputElement)) return;
      if (input.value && input.value !== proposed) return;
      window.clearTimeout(timer);

      const write = (length: number) => {
        if (input.value !== proposed) return;
        // Si el campo recibe el foco a medias se completa de golpe para no estorbar.
        const end = document.activeElement === input ? subject.length : length;
        proposed = subject.slice(0, end);
        input.value = proposed;
        input.dispatchEvent(new Event("input", { bubbles: true }));
        if (end < subject.length) timer = window.setTimeout(() => write(end + 1), SUBJECT_KEY_MS);
      };
      proposed = "";
      input.value = "";
      timer = window.setTimeout(() => write(prefersReducedMotion() ? subject.length : 1), SUBJECT_DELAY_MS);
    });
    return () => {
      window.clearTimeout(timer);
      unsubscribe();
    };
  }, []);

  // La marca de validez vive en el DOM: escribir no vuelve a renderizar el formulario.
  const onInput = (event: FormEvent<HTMLFormElement>) => {
    const control = event.target as HTMLInputElement | HTMLTextAreaElement;
    if (!isField(control.name)) return;
    const { name } = control;
    const valid = schema.shape[name].safeParse(control.value).success;
    control.closest(".form-field")?.toggleAttribute("data-valid", valid);
    if (valid && errors[name]) setErrors((current) => ({ ...current, [name]: undefined }));

    const rect = control.getBoundingClientRect();
    pulses.emit({
      x: rect.left + Math.random() * rect.width,
      y: rect.top + rect.height / 2,
      power: 0.22,
    });
  };

  const onReset = () => {
    formRef.current?.querySelectorAll("[data-valid]").forEach((field) => field.removeAttribute("data-valid"));
  };

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const parsed = schema.safeParse({
      email: String(form.get("email") ?? ""),
      subject: String(form.get("subject") ?? ""),
      message: String(form.get("message") ?? ""),
      website: String(form.get("website") ?? ""),
      startedAt: startedAtRef.current ?? 0,
    });

    if (!parsed.success) {
      const fieldErrors = parsed.error.flatten().fieldErrors;
      setErrors({
        email: fieldErrors.email?.[0],
        subject: fieldErrors.subject?.[0],
        message: fieldErrors.message?.[0],
      });
      setStatus({ type: "error", message: copy.invalid });
      window.requestAnimationFrame(() => {
        formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
      });
      return;
    }

    setErrors({});
    setStatus({ type: "loading", message: copy.sending });

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json", "Content-Language": locale },
        body: JSON.stringify(parsed.data),
      });
      const result = await response.json().catch(() => ({})) as { message?: string };

      if (!response.ok) {
        throw new Error(result.message ?? copy.failure);
      }

      formRef.current?.reset();
      startedAtRef.current = Date.now();
      setStatus({
        type: "success",
        message: result.message ?? copy.success,
      });
      if (formRef.current) emitPulseFrom(formRef.current, 1);
    } catch (error) {
      setStatus({
        type: "error",
        message: error instanceof Error ? error.message : copy.failure,
      });
    }
  };

  return (
    <form
      ref={formRef}
      className="contact-form"
      data-state={status.type}
      data-spotlight
      onInput={onInput}
      onReset={onReset}
      onSubmit={onSubmit}
      noValidate
      aria-label={copy.ariaLabel}
      aria-busy={status.type === "loading"}
    >
      <div className="honeypot" aria-hidden="true">
        <label htmlFor="website">{copy.honeypot}</label>
        <input id="website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>
      <ContactField
        name="email"
        type="email"
        inputMode="email"
        autoComplete="email"
        spellCheck={false}
        label={copy.email}
        placeholder={copy.emailPlaceholder}
        error={errors.email}
      />
      <ContactField
        name="subject"
        type="text"
        autoComplete="off"
        label={copy.subject}
        placeholder={copy.subjectPlaceholder}
        error={errors.subject}
      />
      <ContactField
        name="message"
        multiline
        autoComplete="off"
        label={copy.message}
        placeholder={copy.messagePlaceholder}
        error={errors.message}
      />
      <button
        className="submit-button"
        type="submit"
        disabled={status.type === "loading"}
      >
        <span className="beam" aria-hidden="true" />
        <span>{status.type === "loading" ? copy.submitting : copy.submit}</span>
        {status.type === "loading" ? (
          <LoaderCircle className="form-spinner" aria-hidden="true" size={19} strokeWidth={1.6} />
        ) : (
          <ArrowUpRight aria-hidden="true" size={19} strokeWidth={1.6} />
        )}
      </button>
      <div className="form-status" data-state={status.type} aria-live="polite" role="status">
        {status.message}
      </div>
    </form>
  );
}
