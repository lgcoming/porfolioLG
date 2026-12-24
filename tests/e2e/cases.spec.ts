import { expect, test, type Page } from "@playwright/test";
import { projects } from "@/data/projects";
import { dimmed, holdPage, isMobile, open, placeAt, scrollableInside, shownProjects } from "./helpers";

const card = (page: Page, slug: string) => page.locator(`#${slug} .project-link`);
const heading = (page: Page) => page.getByRole("heading", { level: 1 });
const scrollTop = (page: Page) => page.evaluate(() => window.scrollY);

/** Anota qué imágenes hace viajar el navegador en cada cambio de página. */
const recordJourneys = (page: Page) => page.addInitScript(() => {
  const journeys: string[][] = [];
  Object.assign(window, { journeys });
  const start = document.startViewTransition.bind(document);
  document.startViewTransition = (options) => {
    const transition = start(options);
    void transition.ready.then(() => {
      const pieces = document.getAnimations()
        .map(({ effect }) => (effect as KeyframeEffect | null)?.pseudoElement ?? "")
        .map((pseudo) => /view-transition-group\((case-[\w-]+)\)/.exec(pseudo)?.[1])
        .filter((name) => name !== undefined);
      journeys.push([...new Set(pieces)]);
    }, () => undefined);
    return transition;
  };
});
const journeys = (page: Page) => page.evaluate(() => (window as unknown as { journeys: string[][] }).journeys);

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
});

test("cada proyecto tiene su ficha en los dos idiomas", async ({ request }, testInfo) => {
  test.skip(isMobile(testInfo.project.name), "El HTML es el mismo en móvil");
  test.setTimeout(60_000);
  for (const { slug, title, href, captured } of projects) {
    const addresses = [`/proyectos/${slug}`, `/en/projects/${slug}`];
    for (const [index, address] of addresses.entries()) {
      const response = await request.get(address);
      expect(response.status(), address).toBe(200);
      const html = await response.text();
      expect(html, address).toContain(`<html lang="${["es", "en"][index]}"`);
      expect(html, address).toMatch(new RegExp(`<h1[^>]*aria-label="${title}"`));
      expect(html, address).toMatch(new RegExp(`rel="canonical" href="[^"]+${address}"`));
      for (const translation of addresses) expect(html, address).toMatch(new RegExp(`hrefLang="\\w+" href="[^"]+${translation}"`));
      if (href) expect(html, address).toContain(`href="${href}" target="_blank" rel="noreferrer"`);
    }
    const files = captured ? ["desktop.webp", "mobile.webp", "og.jpg"] : [];
    for (const file of files) expect((await request.get(`/projects/${slug}-${file}`)).status(), file).toBe(200);
  }
});

test("la imagen viaja de la tarjeta a la ficha y vuelve a su sitio", async ({ page }) => {
  await recordJourneys(page);
  await open(page);
  await placeAt(card(page, "precios-luz"), 0.2);
  await card(page, "precios-luz").click();

  await expect(page).toHaveURL(/\/proyectos\/precios-luz$/, { timeout: 15_000 });
  await expect(heading(page)).toHaveAccessibleName("Precios Luz");
  expect(await scrollTop(page)).toBe(0);
  await expect(page.locator(".site-header")).toHaveAttribute("data-compact", "false");

  await page.locator(".case-back").click();
  await expect(page).toHaveURL(/\/#precios-luz$/, { timeout: 15_000 });
  await expect(card(page, "precios-luz")).toBeInViewport();
  await expect(page.locator(".site-header")).toHaveAttribute("data-compact", "true");
  // La presentación de la portada no se interpone al volver.
  await expect(page.locator("html")).toHaveAttribute("data-intro", "done");
  expect(await journeys(page)).toEqual([["case-precios-luz"], ["case-precios-luz"]]);
});

test("la tarjeta avisa mientras la ficha tarda en llegar", async ({ page }) => {
  await open(page);
  await placeAt(card(page, "daycar-homes"), 0.2);
  const signal = card(page, "daycar-homes").locator(".project-scan");
  await expect(signal).not.toHaveAttribute("data-pending", "true");

  const release = await holdPage(page, "/proyectos/daycar-homes");
  await card(page, "daycar-homes").click();
  await expect(signal).toHaveAttribute("data-pending", "true");
  await expect(signal).toHaveCSS("animation-name", "scan-again");

  // Con movimiento reducido avisa igual, pero sin nada que se repita.
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(signal).toHaveCSS("animation-name", "enter-fade");
  release();
  await expect(heading(page)).toHaveAccessibleName("Daycar Homes", { timeout: 15_000 });
});

test("el botón atrás devuelve a la misma altura de la portada", async ({ page }) => {
  await recordJourneys(page);
  await open(page);
  await placeAt(card(page, "vonlippe-design"), 0.35);
  // La altura cuenta desde la pulsación: para pulsar, Playwright recoloca un poco la página.
  const leftAt = page.evaluate(() => new Promise<number>((resolve) => {
    window.addEventListener("click", () => resolve(window.scrollY), { capture: true, once: true });
  }));
  await card(page, "vonlippe-design").click();
  const before = await leftAt;
  await expect(heading(page)).toHaveAccessibleName("VonLippe Design", { timeout: 15_000 });
  // Se vuelve enseguida, con la imagen todavía de camino.
  await expect.poll(() => journeys(page)).toHaveLength(1);
  await page.goBack();
  await expect(page).toHaveURL(/\/$/);
  await expect.poll(async () => Math.abs(await scrollTop(page) - before)).toBeLessThan(2);
  await expect(card(page, "vonlippe-design")).toBeInViewport();
});

test("cada ficha enlaza con la siguiente y la última con la primera", async ({ page }) => {
  await recordJourneys(page);
  await open(page, `/proyectos/${projects.at(-1)!.slug}`);
  const next = page.getByRole("link", { name: `Siguiente proyecto: ${projects[0].title}` });
  await placeAt(next, 0.3);
  await next.click();

  await expect(page).toHaveURL(new RegExp(`/proyectos/${projects[0].slug}$`), { timeout: 15_000 });
  await expect(heading(page)).toHaveAccessibleName(projects[0].title);
  expect(await scrollTop(page)).toBe(0);
  expect(await journeys(page)).toEqual([[`case-${projects[0].slug}`]]);
});

test("la ficha se traduce sin moverse de donde se está leyendo", async ({ page }) => {
  await recordJourneys(page);
  await open(page, "/proyectos/precios-aerotermia");
  const step = page.locator(".case-step").nth(1);
  await placeAt(step, 0.3);
  await expect(page.locator(".site-header")).toHaveAttribute("data-compact", "true");
  const before = (await step.boundingBox())!.y;

  await page.locator(".lang-switch a[hreflang='en']").click();
  await expect(page).toHaveURL(/\/en\/projects\/precios-aerotermia$/, { timeout: 15_000 });
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect.poll(async () => Math.abs((await step.boundingBox())!.y - before)).toBeLessThan(2);
  // Ni se repite la entrada ni viaja la imagen: la página solo cambia de lengua.
  await expect(page.locator(".case-hero")).toHaveAttribute("data-still", "");
  expect((await journeys(page)).flat()).toEqual([]);
});

test("si la traducción tarda, se puede seguir leyendo y no se pierde el sitio", async ({ page }) => {
  await open(page, "/proyectos/precios-aerotermia");
  await placeAt(page.locator(".case-step").first(), 0.3);
  const release = await holdPage(page, "/en/projects/precios-aerotermia");
  await page.locator(".lang-switch a[hreflang='en']").click();
  // La pantalla no espera más de la cuenta: vuelve a responder, todavía en español.
  await page.waitForFunction(() => !document.documentElement.matches(":active-view-transition"));
  await expect(page.locator("html")).toHaveAttribute("lang", "es");

  const step = page.locator(".case-step").nth(3);
  await placeAt(step, 0.35);
  await expect(step).not.toHaveAttribute("data-scene", "");
  const before = (await step.boundingBox())!.y;
  release();
  await expect(page.locator("html")).toHaveAttribute("lang", "en", { timeout: 15_000 });
  await expect.poll(async () => Math.abs((await step.boundingBox())!.y - before)).toBeLessThan(2);
  await expect(page.locator(".case-hero")).toHaveAttribute("data-still", "");
});

test("desde la ficha se llega al formulario con el asunto puesto", async ({ page }) => {
  await open(page, "/proyectos/daycar-homes");
  const talk = page.locator(".case-contact .primary-cta");
  await placeAt(talk, 0.5);
  await talk.click();

  await expect(page).toHaveURL(/\/#contact$/, { timeout: 15_000 });
  await expect(page.locator("#contact")).toBeInViewport();
  await expect(page.getByLabel("Asunto")).toHaveValue("Un proyecto como Daycar Homes");
});

test("las secciones de la portada se alcanzan desde la ficha", async ({ page }, testInfo) => {
  await open(page, "/en/projects/wikipeia");
  if (isMobile(testInfo.project.name)) {
    await page.getByRole("button", { name: "Open menu" }).click();
    await page.locator(".mobile-menu a", { hasText: "Services" }).click();
  } else {
    await page.locator(".nav-links a", { hasText: "Services" }).click();
  }
  await expect(page).toHaveURL(/\/en#services$/, { timeout: 15_000 });
  await expect(page.locator("#services")).toBeInViewport();
  await expect(page.locator(".mobile-menu")).toHaveCount(0);
});

test("el filtro sobrevive a la visita y se suelta si esconde el proyecto que se veía", async ({ page }) => {
  await open(page);
  await page.locator(".filter-chip", { hasText: "WooCommerce" }).click();
  await expect(shownProjects(page)).toHaveCount(4);
  await placeAt(card(page, "vonlippe-design"), 0.2);
  await card(page, "vonlippe-design").click();
  await expect(heading(page)).toHaveAccessibleName("VonLippe Design", { timeout: 15_000 });
  await page.locator(".case-back").click();
  await expect(shownProjects(page)).toHaveCount(4, { timeout: 15_000 });
  await expect(card(page, "vonlippe-design")).toBeInViewport();

  // El siguiente, Clínica Dental Castillo, no usa WooCommerce.
  await card(page, "vonlippe-design").click();
  await expect(heading(page)).toHaveAccessibleName("VonLippe Design", { timeout: 15_000 });
  const next = page.locator(".case-next-link");
  await placeAt(next, 0.3);
  await next.click();
  await expect(heading(page)).toHaveAccessibleName("Clínica Dental Castillo", { timeout: 15_000 });
  await page.locator(".case-back").click();
  await expect(shownProjects(page)).toHaveCount(12, { timeout: 15_000 });
  await expect(card(page, "clinica-dental-castillo")).toBeInViewport();
});

test("la web avanza dentro de su ventana al bajar y vuelve al subir", async ({ page }) => {
  await open(page, "/proyectos/lguia");
  const shift = (selector: string) => page.locator(selector).evaluate((element) => (
    new DOMMatrix(getComputedStyle(element).transform).m42
  ));
  expect(await shift(".case-page")).toBeCloseTo(0, 0);

  await placeAt(page.locator(".case-frame"), 0);
  await expect.poll(() => shift(".case-page")).toBeLessThan(-60);
  await placeAt(page.locator(".case-steps"), -0.2);
  await expect.poll(() => shift(".case-phone-page")).toBeLessThan(-60);

  await page.evaluate(() => window.scrollTo(0, 0));
  await expect.poll(() => shift(".case-page")).toBeGreaterThan(-1);
});

test("la ficha se recorre con el teclado", async ({ page }, testInfo) => {
  test.skip(isMobile(testInfo.project.name), "Comprobación específica de escritorio");
  await open(page, "/proyectos/metabyts");
  await page.keyboard.press("Tab");
  await expect(page.locator(".skip-link")).toBeFocused();
  await page.keyboard.press("Enter");
  // Tras saltar la cabecera: volver, visitar, hablar y siguiente, en ese orden.
  for (const selector of [".case-back", ".case-visit a", ".case-contact a", ".case-next-link"]) {
    await page.keyboard.press("Tab");
    await expect(page.locator(selector)).toBeFocused();
    await expect(page.locator(selector)).toBeInViewport();
    await expect(page.locator(selector)).not.toHaveCSS("outline-style", "none");
  }
  await page.keyboard.press("Enter");
  await expect(heading(page)).toHaveAccessibleName("Camisetas Mundial", { timeout: 15_000 });
});

test("la ficha cabe en cualquier ancho y no se desplaza por dentro", async ({ page }, testInfo) => {
  test.skip(isMobile(testInfo.project.name), "El ancho lo fija la propia prueba");
  await page.goto("/proyectos/clinica-dental-castillo");
  for (const width of [320, 390, 768, 1024, 1440, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    const report = await page.evaluate(() => ({
      overflow: document.documentElement.scrollWidth - window.innerWidth,
      title: document.querySelector(".case-title .split")!.getBoundingClientRect().right,
    }));
    expect(report.overflow, `${width} px`).toBeLessThanOrEqual(0);
    expect(report.title, `${width} px`).toBeLessThanOrEqual(width);
    expect(await scrollableInside(page.locator(
      ".case-hero, .case-view, .case-phone-screen, .case-next-link, .page-section, .site-footer",
    )), `${width} px`).toEqual([]);
  }
});

test("con movimiento reducido la ficha está en su sitio desde el principio", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await recordJourneys(page);
  await open(page, "/proyectos/pijamas-mujer");
  await expect(page.locator("[data-scene]")).toHaveCount(0);
  expect(await dimmed(page.locator("main :is(h1, h2, h3, p, li, dt, dd, img, a)"))).toEqual([]);
  expect(await page.locator(".case-hero").evaluate(
    (hero) => hero.getAnimations({ subtree: true }).length,
  )).toBe(0);

  await page.locator(".case-back").click();
  await expect(card(page, "pijamas-mujer")).toBeInViewport({ timeout: 15_000 });
  expect((await journeys(page)).flat()).toEqual([]);
});

test.describe("sin JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("la ficha se lee entera y se puede volver", async ({ page }) => {
    await page.goto("/proyectos/precios-luz");
    for (const selector of [".case-title", ".case-frame", ".case-phone", ".case-step", ".case-figure", ".case-next-title"]) {
      const piece = page.locator(selector).first();
      await expect(piece).toBeVisible();
      await expect(piece).toHaveCSS("opacity", "1");
      await expect(piece).toHaveCSS("transform", "none");
    }
    await page.locator(".case-back").click();
    await expect(page).toHaveURL(/\/#precios-luz$/);
    await expect(card(page, "precios-luz")).toBeInViewport();
  });
});
