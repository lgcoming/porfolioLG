"use client";

import { Check, Copy } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { emitPulseFrom } from "@/lib/motion/pulse";

type CopyButtonProps = {
  value: string;
  copy: { label: string; idle: string; done: string };
};

const FEEDBACK_MS = 2200;

/** Copia un texto al portapapeles y lo confirma en el propio botón. */
export function CopyButton({ value, copy }: CopyButtonProps) {
  const [copied, setCopied] = useState(false);
  const timer = useRef(0);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const onCopy = async (button: HTMLButtonElement) => {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      // Sin permiso de portapapeles queda el enlace mailto, que está justo al lado.
      return;
    }
    emitPulseFrom(button, 0.6);
    setCopied(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopied(false), FEEDBACK_MS);
  };

  return (
    <button
      className="copy-button"
      type="button"
      data-copied={copied}
      aria-label={copied ? copy.done : copy.label}
      onClick={(event) => void onCopy(event.currentTarget)}
    >
      <span className="copy-button-icons" aria-hidden="true">
        <Copy size={14} strokeWidth={1.7} />
        <Check size={14} strokeWidth={2.2} />
      </span>
      <span aria-hidden="true">{copied ? copy.done : copy.idle}</span>
    </button>
  );
}
