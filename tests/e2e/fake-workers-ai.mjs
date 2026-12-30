// Imita Workers AI de Cloudflare para probar el asistente sin cuenta ni cupo. La respuesta depende de
// la pregunta: «falla» devuelve el error de cupo agotado y «corta» interrumpe la respuesta a medias.
import { createServer } from "node:http";

const port = Number(process.env.PORT);
const requests = [];
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

createServer(async (request, response) => {
  if (request.method !== "POST") {
    response.setHeader("Content-Type", "application/json");
    response.end(JSON.stringify(requests));
    return;
  }

  let raw = "";
  for await (const chunk of request) raw += chunk;
  const body = JSON.parse(raw);
  const question = body.messages.at(-1).content;
  requests.push({ url: request.url, authorization: request.headers.authorization, ...body });

  if (question.includes("falla")) {
    response.writeHead(429, { "Content-Type": "application/json" });
    response.end(JSON.stringify({ errors: [{ code: 3036, message: "daily free allocation used up" }], success: false }));
    return;
  }

  const send = (delta, reason = null) => response.write(`data: ${JSON.stringify({
    object: "chat.completion.chunk",
    model: body.model,
    choices: [{ index: 0, delta, finish_reason: reason }],
  })}\n\n`);
  response.writeHead(200, { "Content-Type": "text/event-stream" });
  send({ role: "assistant", content: "" });
  for (const content of ["Respuesta *", "*de prueba** ", `a: ${question}`]) {
    await wait(150);
    send({ content });
    if (question.includes("corta")) {
      response.destroy();
      return;
    }
  }
  send({}, "stop");
  response.end("data: [DONE]\n\n");
}).listen(port);
