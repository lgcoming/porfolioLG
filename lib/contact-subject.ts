import { createSignal } from "@/lib/signal";

/** Al elegir un servicio se propone su nombre como asunto del formulario de contacto. */
export const subjectRequests = createSignal<string>();
