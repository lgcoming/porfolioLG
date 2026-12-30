import { useCallback, useEffect, useRef, useState } from "react";
import { MAX_MESSAGES, type AssistantMessage } from "@/lib/assistant/conversation";
import type { Locale } from "@/lib/i18n";

type Turn = { question: string; answer: string };
export type AssistantFailure = "busy" | "failed";

const MAX_ANSWER_LENGTH = 4_000;

/** La conversación sobrevive a cerrar el chat y a cambiar de página, no a recargar. */
let saved: Turn[] = [];

const toMessages = (turns: Turn[], question: string): AssistantMessage[] => [
  ...turns.slice(-(MAX_MESSAGES - 1) / 2).flatMap((turn): AssistantMessage[] => [
    { role: "user", content: turn.question },
    { role: "assistant", content: turn.answer.slice(0, MAX_ANSWER_LENGTH) },
  ]),
  { role: "user", content: question },
];

/** Conversación con /api/assistant: los turnos terminados, el que se está escribiendo y el último fallo. */
export function useAssistant(locale: Locale) {
  const requestRef = useRef<AbortController | null>(null);
  const [turns, setTurns] = useState(() => saved);
  const [writing, setWriting] = useState<Turn | null>(null);
  const [failure, setFailure] = useState<AssistantFailure | null>(null);

  // Al cerrar el chat a mitad de respuesta se deja de generar.
  useEffect(() => () => requestRef.current?.abort(), []);

  const ask = useCallback(async (question: string) => {
    if (requestRef.current) return;
    const request = new AbortController();
    requestRef.current = request;
    setFailure(null);
    setWriting({ question, answer: "" });

    try {
      const response = await fetch("/api/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json", "Content-Language": locale },
        body: JSON.stringify({ messages: toMessages(saved, question) }),
        signal: request.signal,
      });
      if (!response.ok || !response.body) {
        setFailure(response.status === 429 ? "busy" : "failed");
        return;
      }

      let answer = "";
      const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
      for (let chunk = await reader.read(); !chunk.done; chunk = await reader.read()) {
        // El chat no interpreta Markdown: si el modelo marca negritas, se quitan los asteriscos.
        answer = (answer + chunk.value).replaceAll("**", "");
        setWriting({ question, answer });
      }
      if (!answer.trim()) {
        setFailure("failed");
        return;
      }
      saved = [...saved, { question, answer }];
      setTurns(saved);
    } catch {
      if (!request.signal.aborted) setFailure("failed");
    } finally {
      requestRef.current = null;
      setWriting(null);
    }
  }, [locale]);

  return { turns, writing, failure, ask };
}
