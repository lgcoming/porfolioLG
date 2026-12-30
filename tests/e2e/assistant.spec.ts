import { expect, test, type Page } from "@playwright/test";
import { isMobile, open, placeAt } from "./helpers";

const FAKE_API = "http://localhost:3199";

/** Cada prueba es una persona distinta: el límite de preguntas de una no afecta a las demás. */
const visitor = () => `10.0.${Math.floor(Math.random() * 256)}.${Math.floor(Math.random() * 256)}`;

test.beforeEach(async ({ context }) => {
  await context.setExtraHTTPHeaders({ "x-forwarded-for": visitor() });
});

const launcher = (page: Page) => page.locator(".assistant-launcher");
const panel = (page: Page) => page.getByRole("dialog", { name: "Asistente IA" });

async function openAssistant(page: Page) {
  await open(page);
  await expect(launcher(page)).toHaveCount(0);
  await placeAt(page.locator("#services"), 0.1);
  await launcher(page).click();
  await expect(panel(page)).toBeVisible();
}

const ask = async (page: Page, question: string) => {
  await panel(page).getByLabel("Tu pregunta").fill(question);
  await panel(page).getByRole("button", { name: "Enviar pregunta" }).click();
};

test("el asistente responde, cabe en la pantalla y recuerda la conversación en otra página", async ({ page }) => {
  await openAssistant(page);
  await expect.poll(async () => {
    const box = (await panel(page).boundingBox())!;
    const { width, height } = page.viewportSize()!;
    return box.x >= 0 && box.y >= 0 && box.x + box.width <= width && box.y + box.height <= height;
  }).toBe(true);

  await panel(page).getByRole("button", { name: "¿Cómo trabaja Luis?" }).click();
  await expect(panel(page).getByText("Respuesta de prueba a: ¿Cómo trabaja Luis?").first()).toBeVisible();
  await expect(panel(page).locator(".assistant-suggestions")).toHaveCount(0);

  await page.keyboard.press("Escape");
  await expect(panel(page)).toHaveCount(0);
  await expect(launcher(page)).toBeFocused();

  await placeAt(page.locator("#lguia"), 0.2);
  await page.getByRole("link", { name: "Ver proyecto Lguia" }).click();
  await expect(page).toHaveURL(/\/proyectos\/lguia$/, { timeout: 15_000 });
  await launcher(page).click();
  await expect(panel(page).locator(".assistant-question")).toHaveCount(1);

  await panel(page).getByRole("link", { name: "Escribir a Luis" }).click();
  await expect(page).toHaveURL(/\/#contact$/, { timeout: 15_000 });
  await expect(panel(page)).toHaveCount(0);
});

test("la petición lleva el contexto de la web, los límites y la conversación anterior", async ({ page, request }) => {
  const id = `consulta ${Math.random()}`;
  await openAssistant(page);
  await ask(page, id);
  await expect(panel(page).locator(".assistant-answer").last()).toHaveText(`Respuesta de prueba a: ${id}`);
  await ask(page, `segunda ${id}`);
  await expect(panel(page).locator(".assistant-answer").last()).toHaveText(`Respuesta de prueba a: segunda ${id}`);

  const sent = await (await request.get(FAKE_API)).json() as {
    url: string;
    authorization: string;
    max_completion_tokens: number;
    messages: { role: string; content: string }[];
  }[];
  const body = sent.find(({ messages }) => messages.at(-1)?.content === `segunda ${id}`)!;
  expect(body.messages.map(({ role }) => role)).toEqual(["system", "user", "assistant", "user"]);
  expect(body.url).toBe("/accounts/cuenta-de-prueba/ai/v1/chat/completions");
  expect(body.authorization).toBe("Bearer clave-de-prueba");
  expect(body.max_completion_tokens).toBeLessThanOrEqual(1_000);
  for (const known of ["Agentes IA Operativos 24/7", "Precios Luz", "Me cuentas tu idea", "menos de 48 horas"]) {
    expect(body.messages[0].content).toContain(known);
  }
});

test("al final de la página los botones fijos no tapan los enlaces del pie", async ({ page }) => {
  await open(page);
  await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" }));
  await expect(launcher(page)).toBeVisible();
  await expect(page.locator(".back-to-top")).toBeVisible();
  await expect.poll(() => page.evaluate(() => {
    const buttons = [...document.querySelectorAll(".assistant-launcher, .back-to-top")].map((button) => button.getBoundingClientRect());
    return [...document.querySelectorAll(".footer-bar a, .footer-copy")].filter((item) => {
      // El texto puede ocupar menos que su caja: se mide lo escrito.
      const range = document.createRange();
      range.selectNodeContents(item);
      return [...range.getClientRects()].some((line) => buttons.some((button) => (
        line.left < button.right && line.right > button.left && line.top < button.bottom && line.bottom > button.top
      )));
    }).map((item) => item.textContent);
  })).toEqual([]);
});

test("si la respuesta falla o se corta, se avisa y se puede volver a preguntar", async ({ page }) => {
  await openAssistant(page);
  for (const question of ["esto falla", "esto se corta"]) {
    await ask(page, question);
    await expect(panel(page).getByRole("alert")).toHaveText(/Ahora mismo no puedo responder/);
    await expect(panel(page).locator(".assistant-turn")).toHaveCount(0);
  }
  await ask(page, "ahora sí");
  await expect(panel(page).locator(".assistant-answer").last()).toHaveText("Respuesta de prueba a: ahora sí");
  await expect(panel(page).getByRole("alert")).toHaveCount(0);
});

test("la API solo atiende a la propia web y corta a quien insiste", async ({ request, baseURL }, testInfo) => {
  test.skip(isMobile(testInfo.project.name), "Una comprobación del endpoint es suficiente");
  const post = (data: unknown, headers: Record<string, string>) => (
    request.post("/api/assistant", { data, headers: { "x-forwarded-for": visitor(), ...headers } })
  );
  const own = { origin: baseURL! };
  const question = { messages: [{ role: "user", content: "hola" }] };

  expect((await post(question, {})).status()).toBe(403);
  expect((await post(question, { origin: "https://example.com" })).status()).toBe(403);
  expect((await post({ messages: [] }, own)).status()).toBe(400);
  expect((await post({ messages: [{ role: "user", content: "a".repeat(501) }] }, own)).status()).toBe(400);
  expect((await post({ messages: [{ role: "assistant", content: "hola" }] }, own)).status()).toBe(400);

  const insistent = { ...own, "x-forwarded-for": visitor() };
  const statuses: number[] = [];
  for (let attempt = 0; attempt < 13; attempt += 1) statuses.push((await post({ messages: [] }, insistent)).status());
  expect(statuses.slice(0, 12)).toEqual(Array(12).fill(400));
  expect(statuses[12]).toBe(429);
});
