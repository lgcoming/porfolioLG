import type { AssistantMessage } from "@/lib/assistant/conversation";

/**
 * Modelo abierto servido por Workers AI de Cloudflare. En su plan gratuito, al agotar lo incluido
 * cada día las peticiones fallan hasta el siguiente: nunca se cobra.
 */
const MODEL = "@cf/google/gemma-4-26b-a4b-it";
const MAX_TOKENS = 700;
const TIMEOUT_MS = 45_000;

type Chunk = { choices?: { delta?: { content?: string | null }; finish_reason?: string | null }[] };

/**
 * Dato de la cuenta sin los espacios que se cuelan al copiarlo. Si está mal pegado se avisa aquí,
 * con su nombre y nunca su valor: el error de `fetch` escribiría la clave entera en el registro.
 */
function readSetting(name: "CLOUDFLARE_ACCOUNT_ID" | "CLOUDFLARE_API_TOKEN") {
  const value = process.env[name]?.trim() ?? "";
  if (!/^[\w-]+$/.test(value)) throw new Error(`${name} está mal copiado: debe ser un único valor, sin espacios ni comillas`);
  return value;
}

/** Pregunta al modelo. Resuelve cuando empieza a responder y falla si no puede hacerlo. */
export async function askModel(instructions: string, messages: AssistantMessage[], signal: AbortSignal) {
  const api = process.env.CLOUDFLARE_API_URL || "https://api.cloudflare.com/client/v4";
  const response = await fetch(`${api}/accounts/${readSetting("CLOUDFLARE_ACCOUNT_ID")}/ai/v1/chat/completions`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${readSetting("CLOUDFLARE_API_TOKEN")}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: MODEL,
      messages: [{ role: "system", content: instructions }, ...messages],
      max_completion_tokens: MAX_TOKENS,
      // Las consultas son sencillas: contesta sin razonar antes, que gastaría del cupo diario.
      chat_template_kwargs: { enable_thinking: false },
      stream: true,
    }),
    signal: AbortSignal.any([signal, AbortSignal.timeout(TIMEOUT_MS)]),
  });
  if (!response.ok || !response.body) {
    throw new Error(`Workers AI ${response.status}: ${(await response.text()).slice(0, 300)}`);
  }
  return readAnswer(response.body);
}

/** Texto de la respuesta según llega. Si se corta antes de terminar, falla. */
async function* readAnswer(body: ReadableStream<Uint8Array>) {
  const decoder = new TextDecoder();
  let pending = "";
  let finished = false;

  for await (const bytes of body) {
    const lines = (pending + decoder.decode(bytes, { stream: true })).split("\n");
    pending = lines.pop() ?? "";
    for (const line of lines) {
      const data = line.startsWith("data:") ? line.slice(5).trim() : "";
      if (!data || data === "[DONE]") continue;
      const choice = (JSON.parse(data) as Chunk).choices?.[0];
      if (choice?.delta?.content) yield choice.delta.content;
      if (choice?.finish_reason) finished = true;
    }
  }
  if (!finished) throw new Error("Workers AI: respuesta incompleta");
}
