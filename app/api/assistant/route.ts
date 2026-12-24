import Anthropic from "@anthropic-ai/sdk";
import { conversationSchema } from "@/lib/assistant/conversation";
import { isAssistantEnabled } from "@/lib/assistant/enabled";
import { getInstructions } from "@/lib/assistant/instructions";
import { defaultLocale, hasLocale } from "@/lib/i18n";
import { createRateLimiter, getIdentifier } from "@/lib/rate-limit";

export const runtime = "nodejs";
export const maxDuration = 60;

const DEFAULT_MODEL = "claude-opus-5-6";
/** Tope de lo que puede costar una respuesta. Incluye lo que el modelo piensa antes de escribir. */
const MAX_TOKENS = 2_000;
const MAX_BODY_LENGTH = 40_000;
const isRateLimited = createRateLimiter({ windowMs: 10 * 60 * 1000, max: 12 });

const reject = (status: number) => new Response(null, { status });

/** Solo la propia web puede preguntar: así nadie gasta la clave desde otra página. */
function isSameOrigin(request: Request) {
  const origin = request.headers.get("origin") ?? "";
  return URL.canParse(origin) && new URL(origin).host === request.headers.get("host");
}

async function readConversation(request: Request) {
  const body = await request.text();
  if (body.length > MAX_BODY_LENGTH) return null;
  try {
    return conversationSchema.safeParse(JSON.parse(body)).data ?? null;
  } catch {
    return null;
  }
}

function describeError(error: unknown) {
  if (error instanceof Anthropic.AuthenticationError) return "clave no válida";
  if (error instanceof Anthropic.RateLimitError) return "límite de la API alcanzado";
  if (error instanceof Anthropic.APIError) return `error ${error.status ?? "de conexión"}: ${error.message}`;
  return error instanceof Error ? error.message : "error desconocido";
}

/** Responde con el texto según se escribe. Si algo falla a medias, la respuesta se corta con error. */
export async function POST(request: Request) {
  if (!isAssistantEnabled()) return reject(503);
  if (!isSameOrigin(request)) return reject(403);
  if (isRateLimited(getIdentifier(request), Date.now())) return reject(429);

  const conversation = await readConversation(request);
  if (!conversation) return reject(400);

  const language = request.headers.get("content-language") ?? "";
  const answer = new Anthropic({ maxRetries: 1, timeout: 45_000 }).beta.messages.stream({
    model: process.env.ASSISTANT_MODEL || DEFAULT_MODEL,
    max_tokens: MAX_TOKENS,
    output_config: { effort: "low" },
    // Si un filtro de seguridad rechaza una pregunta legítima, la contesta otro modelo.
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
    system: [{
      type: "text",
      text: getInstructions(hasLocale(language) ? language : defaultLocale),
      cache_control: { type: "ephemeral" },
    }],
    messages: conversation.messages,
  }, { signal: request.signal });

  const encoder = new TextEncoder();
  const body = new ReadableStream<Uint8Array>({
    async start(controller) {
      try {
        for await (const event of answer) {
          if (event.type === "content_block_delta" && event.delta.type === "text_delta") {
            controller.enqueue(encoder.encode(event.delta.text));
          }
        }
        const { stop_reason: reason } = await answer.finalMessage();
        if (reason === "refusal") throw new Error("el modelo no ha querido responder");
        controller.close();
      } catch (error) {
        // Cerrar el chat a mitad de respuesta no es un fallo.
        if (!request.signal.aborted) console.error("Assistant answer failed:", describeError(error));
        controller.error(error);
      }
    },
    cancel() {
      answer.abort();
    },
  });

  return new Response(body, {
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" },
  });
}
