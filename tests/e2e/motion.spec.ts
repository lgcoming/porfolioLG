import { expect, test, type Locator, type Page } from "@playwright/test";

const isMobile = (projectName: string) => projectName.startsWith("mobile");

/** Abre la página con desplazamiento instantáneo para poder colocar cada pieza con exactitud. */
async function open(page: Page, path = "/") {
  await page.goto(path);
  await page.evaluate(() => {
    document.documentElement.style.scrollBehavior = "auto";
  });
}

/**
 * Coloca el borde superior del elemento a una fracción de la altura del viewport. Mide con
 * `offsetTop` porque la caja visible está desplazada mientras dura la entrada.
 */
async function placeAt(target: Locator, fraction: number) {
  await target.evaluate((element, at) => {
    let top = 0;
    for (let node = element as HTMLElement | null; node; node = node.offsetParent as HTMLElement | null) {
      top += node.offsetTop;
    }
    window.scrollTo(0, top - window.innerHeight * at);
  }, fraction);
}

const shownProjects = (page: Page) => page.locator(".project-case").filter({ visible: true });

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
});

test("cada tarjeta entra con el scroll y suelta sus transformaciones al asentarse", async ({ page }) => {
  await open(page);
  const card = page.locator(".project-reveal").first();
  const appearance = () => card.evaluate((element) => {
    const { opacity, transform, willChange } = getComputedStyle(element);
    return { opacity, transform, willChange };
  });
  const settled = { opacity: "1", transform: "none", willChange: "auto" };

  await expect(card).toHaveAttribute("data-scene", "");
  await placeAt(card, 0.8);
  await expect.poll(async () => Number((await appearance()).opacity)).toBeGreaterThan(0.3);
  expect((await appearance()).transform).not.toBe("none");

  await placeAt(card, 0.3);
  await expect(card).not.toHaveAttribute("data-scene");
  expect(await appearance()).toEqual(settled);

  // Al subir, la entrada se deshace.
  await page.evaluate(() => window.scrollTo(0, 0));
  await expect(card).toHaveAttribute("data-scene", "");
});

test("cada filtro muestra los proyectos que anuncia y lo deja todo asentado", async ({ page }) => {
  await open(page);
  const filters = page.getByRole("group", { name: "Filtrar proyectos por tecnología" });
  const settled = async () => {
    await expect.poll(() => shownProjects(page).evaluateAll((cards) => cards.filter((card) => (
      card.getAnimations().length || getComputedStyle(card).opacity !== "1"
    )).length)).toBe(0);
    // La página ha cambiado de alto: la barra de la cabecera tiene que enterarse sin mover el scroll.
    await expect.poll(() => page.evaluate(() => {
      const bar = new DOMMatrix(getComputedStyle(document.querySelector(".scroll-progress")!).transform).a;
      const { scrollHeight, clientHeight } = document.documentElement;
      return Math.abs(bar - window.scrollY / (scrollHeight - clientHeight));
    })).toBeLessThan(0.002);
  };
  await placeAt(filters, 0.3);

  // Cada cambio llega con el anterior todavía en movimiento.
  for (const chip of await filters.getByRole("button").all()) {
    await chip.click();
    await expect(chip).toHaveAttribute("aria-pressed", "true");
    await expect(filters.locator("[aria-pressed='true']")).toHaveCount(1);
    await expect(shownProjects(page)).toHaveCount(Number(await chip.locator(".filter-count").textContent()));
  }
  await settled();

  await filters.getByRole("button", { name: "WooCommerce" }).click();
  await expect(shownProjects(page).getByRole("heading")).toHaveText([
    "Pijamas Mujer", "Colchonfy", "VonLippe Design", "Camisetas Mundial",
  ]);
  await expect(page.locator("#projects [aria-live]")).toHaveText("Proyectos visibles: 4");

  // Ida y vuelta antes de que terminen de apagarse las que iban a salir.
  await filters.evaluate(async (group) => {
    const press = (name: string) => Array.from(group.querySelectorAll("button"))
      .find((button) => button.textContent?.startsWith(name))?.click();
    press("Tailwind CSS");
    await new Promise(requestAnimationFrame);
    press("WooCommerce");
  });
  await expect(shownProjects(page)).toHaveCount(4);
  await settled();
});

test("el filtro elegido se conserva al cambiar de idioma y se quita al volver a pulsarlo", async ({ page }) => {
  await open(page);
  const chip = page.locator(".filter-chip", { hasText: "WooCommerce" });
  await chip.click();
  await expect(shownProjects(page)).toHaveCount(4);

  await page.locator(".lang-switch a[hreflang='en']").click();
  await expect(page).toHaveURL(/\/en$/);
  await expect(page.getByRole("group", { name: "Filter projects by technology" })).toBeVisible();
  await expect(chip).toHaveAttribute("aria-pressed", "true");
  await expect(shownProjects(page)).toHaveCount(4);

  await chip.press("Enter");
  await expect(page.getByRole("button", { name: "All", exact: true })).toHaveAttribute("aria-pressed", "true");
  await expect(shownProjects(page)).toHaveCount(12);
});

test("elegir un servicio propone su nombre como asunto sin pisar lo escrito", async ({ page }) => {
  await open(page);
  const subject = page.getByLabel("Asunto");
  const service = (name: string) => page.locator(".service-row", { hasText: name });

  await service("Posicionamiento SEO").click();
  await expect(subject).toHaveValue("Posicionamiento SEO");
  await expect(page.locator('.form-field[data-field="subject"]')).toHaveAttribute("data-valid", "");

  await service("Chatbots Personalizados").click();
  await expect(subject).toHaveValue("Chatbots Personalizados");

  await subject.fill("Mi propio asunto");
  await service("Posicionamiento SEO").click();
  await page.waitForTimeout(1_200);
  await expect(subject).toHaveValue("Mi propio asunto");
});

test("la invitación abierta de servicios no escribe ningún asunto", async ({ page }) => {
  await open(page);
  await page.locator(".service-row", { hasText: "¿Necesitas algo más?" }).click();
  await page.waitForTimeout(1_200);
  await expect(page.getByLabel("Asunto")).toHaveValue("");
});

test("el email se copia con un clic y el botón lo confirma", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await open(page);

  await page.getByRole("button", { name: "Copiar email" }).click();
  await expect(page.getByRole("button", { name: "Copiado" })).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
    (await page.locator(".contact-email").getAttribute("href"))?.replace("mailto:", ""),
  );
  await expect(page.getByRole("button", { name: "Copiar email" })).toBeVisible({ timeout: 4_000 });
});

test("la retícula encuadra la tarjeta y la tarjeta se inclina hacia el puntero", async ({ page }, testInfo) => {
  test.skip(isMobile(testInfo.project.name), "Solo con puntero de precisión");
  await open(page);
  const card = page.locator(".project-link").first();
  const reticle = page.locator(".reticle");
  await placeAt(card, 0.25);
  await expect(page.locator(".project-reveal").first()).not.toHaveAttribute("data-scene");

  await card.hover({ position: { x: 60, y: 60 } });
  await expect(reticle).toHaveAttribute("data-state", "locked");
  await expect(reticle).toHaveAttribute("data-label", "");
  await expect(page.locator(".reticle-label")).toHaveText("VER ↗");
  await expect(card).toHaveAttribute("data-lit", "");
  expect(await card.evaluate((element) => getComputedStyle(element).transform)).toContain("matrix3d");
  await expect.poll(() => page.evaluate(() => {
    const corner = new DOMMatrix(getComputedStyle(document.querySelector(".reticle-corner")!).transform);
    const rect = document.querySelector(".project-link")!.getBoundingClientRect();
    return Math.hypot(corner.m41 - rect.left, corner.m42 - rect.top);
  })).toBeLessThan(12);

  // Al salir no queda ni la inclinación ni la luz.
  await page.mouse.move(4, 300);
  await expect(card).not.toHaveAttribute("data-lit");
  await expect(card).not.toHaveAttribute("style", /--rx/);
  await expect(reticle).toHaveAttribute("data-state", "idle");
});

test("el indicador de la cabecera acompaña a la sección que se lee", async ({ page }, testInfo) => {
  test.skip(isMobile(testInfo.project.name), "La navegación en línea es de escritorio");
  await open(page);
  for (const [id, label] of [["projects", "Proyectos"], ["services", "Servicios"]]) {
    await placeAt(page.locator(`#${id}`), 0.1);
    const link = page.locator(".nav-links a", { hasText: label });
    await expect(link).toHaveAttribute("aria-current", "location");
    await expect.poll(async () => {
      const [bar, text] = await Promise.all([page.locator(".nav-indicator").boundingBox(), link.boundingBox()]);
      return Math.max(Math.abs(bar!.x - text!.x), Math.abs(bar!.width - text!.width));
    }).toBeLessThan(1);
  }
});

test("en táctil solo se enciende la pieza que cruza el centro", async ({ page }, testInfo) => {
  test.skip(!isMobile(testInfo.project.name), "Comprobación específica de móvil");
  await open(page);
  const cards = page.locator(".project-link");
  for (const index of [0, 2]) {
    await placeAt(cards.nth(index), 0.2);
    await expect(cards.nth(index)).toHaveAttribute("data-focus", "");
    await expect(page.locator("[data-focus]")).toHaveCount(1);
  }
});

test("las tarjetas muestran su imagen en tablet", async ({ page }, testInfo) => {
  test.skip(isMobile(testInfo.project.name), "El ancho lo fija la propia prueba");
  await page.setViewportSize({ width: 768, height: 1024 });
  await open(page);
  const heights = await page.locator(".project-media").evaluateAll((items) => (
    items.map((item) => item.getBoundingClientRect().height)
  ));
  expect(heights).toHaveLength(12);
  expect(Math.min(...heights)).toBeGreaterThan(200);
});

test("la presentación se ve una vez: al cambiar de idioma no se repite ni se mueve lo que se lee", async ({ page }) => {
  await open(page);
  const card = page.locator(".project-link").nth(3);
  await placeAt(card, 0.3);
  await expect(page.locator("html")).toHaveAttribute("data-intro", "done", { timeout: 5_000 });
  const before = (await card.boundingBox())!.y;

  await page.locator(".lang-switch a[hreflang='en']").click();
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page.locator("html")).toHaveAttribute("data-intro", "done");
  expect(await page.locator(".brand img").evaluate((logo) => getComputedStyle(logo).animationName)).toBe("none");
  await expect.poll(async () => Math.abs((await card.boundingBox())!.y - before)).toBeLessThan(2);
});

test("con movimiento reducido todo el contenido está en su sitio desde el principio", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await open(page);
  await expect(page.locator(".typing-live")).toHaveText("Luis Gómez");
  await page.waitForTimeout(300);

  await expect(page.locator("[data-scene]")).toHaveCount(0);
  await expect(page.locator(".reticle")).toBeHidden();
  const hidden = await page.locator("main :is(h2, h3, p, li, img, form, .service-row, .project-link)").evaluateAll(
    (elements) => elements.filter((element) => {
      for (let node: Element | null = element; node; node = node.parentElement) {
        if (Number(getComputedStyle(node).opacity) < 0.5) return true;
      }
      return false;
    }).map((element) => element.className || element.tagName),
  );
  expect(hidden).toEqual([]);

  await page.locator(".filter-chip", { hasText: "WooCommerce" }).click();
  expect(await page.locator(".project-case").evaluateAll(
    (cards) => cards.flatMap((card) => card.getAnimations({ subtree: true })).length,
  )).toBe(0);
  await expect(shownProjects(page)).toHaveCount(4);
});

test.describe("sin JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("el contenido se lee entero", async ({ page }) => {
    await page.goto("/");
    for (const selector of ["#projects-title", ".project-reveal", ".service-row", ".contact-form", ".footer-wordmark"]) {
      const piece = page.locator(selector).first();
      await expect(piece).toBeVisible();
      await expect(piece).toHaveCSS("opacity", "1");
      await expect(piece).toHaveCSS("transform", "none");
    }
    await expect(page.locator(".project-curtain").first()).toBeHidden();
    await expect(page.locator(".project-filter")).toBeHidden();
    await expect(shownProjects(page)).toHaveCount(12);
  });
});

test("ninguna sección se puede desplazar por dentro", async ({ page }) => {
  await page.goto("/");
  // A media salida el contenido del hero sobresale de su marco.
  await page.evaluate(() => window.scrollTo({ top: window.innerHeight * 0.4, behavior: "instant" }));
  await expect(page.locator(".hero-content")).toHaveAttribute("data-scene", "");

  const areas = page.locator(".hero-section, .page-section, .site-footer, .technology-marquee, .technology-row");
  const shifted = await areas.evaluateAll((elements) => elements.filter((element) => {
    element.scrollTo({ left: 60, top: 60, behavior: "instant" });
    return element.scrollLeft !== 0 || element.scrollTop !== 0;
  }).map((element) => element.className));
  expect(shifted).toEqual([]);
});
