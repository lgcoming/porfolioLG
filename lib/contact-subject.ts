import { createSignal } from "@/lib/signal";

const requests = createSignal<string>();
/** Asunto pedido desde otra página: espera a que se monte el formulario. */
let pending: string | null = null;

/** Propone un asunto para el formulario de contacto, esté en esta página o en la siguiente. */
export function requestSubject(subject: string) {
  pending = subject;
  requests.emit(subject);
}

export function onSubjectRequest(listener: (subject: string) => void) {
  const unsubscribe = requests.subscribe((subject) => {
    pending = null;
    listener(subject);
  });
  if (pending) {
    listener(pending);
    // En desarrollo React monta, desmonta y vuelve a montar seguido: hasta entonces no se da por entregado.
    queueMicrotask(() => {
      pending = null;
    });
  }
  return unsubscribe;
}
