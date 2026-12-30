import { conversationSchema } from "@/lib/assistant/conversation";
import { isAssistantEnabled } from "@/lib/assistant/enabled";
import { getInstructions } from "@/lib/assistant/instructions";
import { askModel } from "@/lib/assistant/model";
import { defaultLocale, hasLocale } from "@/lib/i18n";
import { createRateLimiter, getIdentifier } from "@/lib/rate-limit";

export const runtime = "nodejs";
export const maxDuration = 60;

const MAX_BODY_LENGTH = 40_000;
const isRateLimited = createRateLimiter({ windowMs: 10 * 60 * 1000, max: 12 });

const reject = (status: number) => new Response(null, { status });

/** Solo la propia web puede preguntar: así nadie gasta el cupo desde otra página. */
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

/** Responde con el texto según se escribe. Si algo falla a medias, la respuesta se corta con error. */
export async function POST(request: Request) {
  if (!isAssistantEnabled()) return reject(503);
  if (!isSameOrigin(request)) return reject(403);
  if (isRateLimited(getIdentifier(request), Date.now())) return reject(429);

  const conversation = await readConversation(request);
  if (!conversation) return reject(400);

  // Se deja de generar tanto si se cierra la conexión como si el chat abandona la lectura.
  const closed = new AbortController();
  const signal = AbortSignal.any([request.signal, closed.signal]);
  const logFailure = (error: unknown) => {
    if (!signal.aborted) console.error("Assistant answer failed:", error instanceof Error ? error.message : error);
  };

  try {
    const language = request.headers.get("content-language") ?? "";
    const instructions = getInstructions(hasLocale(language) ? language : defaultLocale);
    const answer = await askModel(instructions, conversation.messages, signal);
    const encoder = new TextEncoder();

    return new Response(new ReadableStream<Uint8Array>({
      async start(controller) {
        try {
          for await (const text of answer) controller.enqueue(encoder.encode(text));
          controller.close();
        } catch (error) {
          logFailure(error);
          controller.error(error);
        }
      },
      cancel() {
        closed.abort();
      },
    }), {
      headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" },
    });
  } catch (error) {
    logFailure(error);
    return reject(503);
  }
}
