import type { Locator, Page } from "@playwright/test";

export const isMobile = (projectName: string) => projectName.startsWith("mobile");

/** Abre la página, ya interactiva, con desplazamiento instantáneo para colocar cada pieza con exactitud. */
export async function open(page: Page, path = "/") {
  await page.goto(path);
  // La cabecera coloca su indicador en cuanto React toma el control. Antes, un clic navegaría sin él.
  await page.locator(".nav-indicator[style]").waitFor({ state: "attached" });
  await page.evaluate(() => {
    document.documentElement.style.scrollBehavior = "auto";
  });
}

/**
 * Coloca el borde superior del elemento a una fracción de la altura del viewport. Mide con
 * `offsetTop` porque la caja visible está desplazada mientras dura la entrada.
 */
export async function placeAt(target: Locator, fraction: number) {
  await target.evaluate((element, at) => {
    let top = 0;
    for (let node = element as HTMLElement | null; node; node = node.offsetParent as HTMLElement | null) {
      top += node.offsetTop;
    }
    window.scrollTo(0, top - window.innerHeight * at);
  }, fraction);
}

/** Retiene una página, como en una conexión lenta, hasta que se llama a la función que devuelve. */
export async function holdPage(page: Page, path: string) {
  let release = () => {};
  const released = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route(`**${path}*`, async (route) => {
    await released;
    await route.continue();
  });
  return release;
}

export const shownProjects = (page: Page) => page.locator(".project-case").filter({ visible: true });

/** Clases de los elementos que se pueden desplazar por dentro. */
export const scrollableInside = (areas: Locator) => areas.evaluateAll((elements) => elements.filter((element) => {
  element.scrollTo({ left: 60, top: 60, behavior: "instant" });
  return element.scrollLeft !== 0 || element.scrollTop !== 0;
}).map((element) => element.className));

/** Contenido que se queda apagado, por él mismo o por algo que lo envuelve. */
export const dimmed = (content: Locator) => content.evaluateAll((elements) => elements.filter((element) => {
  for (let node: Element | null = element; node; node = node.parentElement) {
    if (Number(getComputedStyle(node).opacity) < 0.5) return true;
  }
  return false;
}).map((element) => element.className || element.tagName));
