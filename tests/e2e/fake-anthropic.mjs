// Imita la API de Anthropic para probar el asistente sin clave ni gasto. La respuesta depende de la
// pregunta: «falla» devuelve un error y «corta» interrumpe la respuesta a medias.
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
  requests.push(body);

  if (question.includes("falla")) {
    response.writeHead(401, { "Content-Type": "application/json" });
    response.end(JSON.stringify({ type: "error", error: { type: "authentication_error", message: "invalid x-api-key" } }));
    return;
  }

  const send = (event) => response.write(`event: ${event.type}\ndata: ${JSON.stringify(event)}\n\n`);
  response.writeHead(200, { "Content-Type": "text/event-stream" });
  send({
    type: "message_start",
    message: {
      id: "msg_test", type: "message", role: "assistant", model: body.model, content: [],
      stop_reason: null, stop_sequence: null, usage: { input_tokens: 10, output_tokens: 1 },
    },
  });
  send({ type: "content_block_start", index: 0, content_block: { type: "text", text: "" } });
  for (const text of ["Respuesta ", "de prueba ", `a: ${question}`]) {
    await wait(150);
    send({ type: "content_block_delta", index: 0, delta: { type: "text_delta", text } });
    if (question.includes("corta")) {
      response.destroy();
      return;
    }
  }
  send({ type: "content_block_stop", index: 0 });
  send({ type: "message_delta", delta: { stop_reason: "end_turn", stop_sequence: null }, usage: { output_tokens: 12 } });
  send({ type: "message_stop" });
  response.end();
}).listen(port);
