import { z } from "zod";

export const MAX_QUESTION_LENGTH = 500;
/** Mensajes que recuerda el asistente, contando la pregunta nueva. Impar: empieza y acaba la persona. */
export const MAX_MESSAGES = 9;

const messageSchema = z.discriminatedUnion("role", [
  z.object({ role: z.literal("user"), content: z.string().trim().min(1).max(MAX_QUESTION_LENGTH) }),
  z.object({ role: z.literal("assistant"), content: z.string().trim().min(1).max(4_000) }),
]);

export type AssistantMessage = z.infer<typeof messageSchema>;

/** Conversación por turnos que termina con la pregunta por responder. */
export const conversationSchema = z.object({
  messages: z.array(messageSchema).min(1).max(MAX_MESSAGES).refine((messages) => (
    messages.length % 2 === 1
    && messages.every(({ role }, index) => role === (index % 2 === 0 ? "user" : "assistant"))
  )),
});
