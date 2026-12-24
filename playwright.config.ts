import { defineConfig, devices } from "@playwright/test";

// A dedicated port so the suite never reuses an unrelated app already running on :3000.
const port = Number(process.env.PLAYWRIGHT_PORT ?? 3100);
const baseURL = `http://localhost:${port}`;
// El asistente se prueba contra una API de mentira: ni clave ni gasto.
const fakeApi = "http://localhost:3199";

export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: true,
  workers: 2,
  retries: 0,
  reporter: "list",
  use: {
    baseURL,
    trace: "retain-on-failure",
  },
  webServer: [
    {
      command: "node tests/e2e/fake-anthropic.mjs",
      url: fakeApi,
      env: { PORT: "3199" },
      reuseExistingServer: true,
    },
    {
      command: `pnpm dev --port ${port}`,
      url: baseURL,
      env: { ANTHROPIC_API_KEY: "clave-de-prueba", ANTHROPIC_BASE_URL: fakeApi },
      reuseExistingServer: true,
      timeout: 120_000,
    },
  ],
  projects: [
    {
      name: "desktop-chromium",
      use: { ...devices["Desktop Chrome"], channel: "chrome" },
    },
    {
      name: "mobile-chromium",
      use: { ...devices["Pixel 7"], channel: "chrome" },
    },
  ],
});
