import { follow, type PointerState, type PointerStep } from "@/components/motion/pointer/shared";

const SURFACES = "[data-tilt], [data-spotlight]";
const MAX_TILT = 5;
const INERTIA = 95;
const SETTLED = 0.002;

/** Posición del puntero dentro de la superficie (0 a 1) y cuánto está encendida. */
type Surface = { x: number; y: number; lit: number };

/**
 * Superficies que reaccionan al puntero. Publica en cada una `--gx` y `--gy` (posición
 * de la luz en %), `--lit` (intensidad) y, con `data-tilt`, `--rx` y `--ry` (grados).
 * Mientras alguna está encendida lleva `data-lit`; apagada no deja estilos ni capas.
 */
export function createSurfaces(pointer: PointerState): PointerStep {
  const surfaces = new Map<HTMLElement, Surface>();

  let active: HTMLElement | null = null;
  let rect: DOMRect | undefined;

  const measure = () => {
    active = pointer.inside ? pointer.target?.closest<HTMLElement>(SURFACES) ?? null : null;
    rect = active?.getBoundingClientRect();
  };

  const advance = (delta: number) => {
    if (active && !surfaces.has(active)) surfaces.set(active, { x: 0.5, y: 0.5, lit: 0 });
    const ease = follow(delta, INERTIA);
    let moving = false;

    surfaces.forEach((surface, element) => {
      const over = element === active ? rect : undefined;
      const goalX = over ? (pointer.x - over.left) / over.width : 0.5;
      const goalY = over ? (pointer.y - over.top) / over.height : 0.5;
      const lit = over ? 1 : 0;
      // Al entrar la luz nace bajo el puntero; al salir se apaga donde estaba.
      if (over && surface.lit < 0.02) {
        surface.x = goalX;
        surface.y = goalY;
      } else if (over) {
        surface.x += (goalX - surface.x) * ease;
        surface.y += (goalY - surface.y) * ease;
      }
      const rest = Math.max(Math.abs(lit - surface.lit), over ? Math.abs(goalX - surface.x) : 0, over ? Math.abs(goalY - surface.y) : 0);
      surface.lit += (lit - surface.lit) * ease;

      if (!over && surface.lit < 0.004) {
        for (const property of ["--gx", "--gy", "--lit", "--rx", "--ry"]) element.style.removeProperty(property);
        element.removeAttribute("data-lit");
        surfaces.delete(element);
        return;
      }
      element.toggleAttribute("data-lit", true);
      element.style.setProperty("--gx", `${(surface.x * 100).toFixed(2)}%`);
      element.style.setProperty("--gy", `${(surface.y * 100).toFixed(2)}%`);
      element.style.setProperty("--lit", surface.lit.toFixed(3));
      if (element.hasAttribute("data-tilt")) {
        element.style.setProperty("--rx", ((0.5 - surface.y) * 2 * MAX_TILT * surface.lit).toFixed(3));
        element.style.setProperty("--ry", ((surface.x - 0.5) * 2 * MAX_TILT * surface.lit).toFixed(3));
      }
      if (rest > SETTLED) moving = true;
    });
    return moving;
  };

  return { measure, advance };
}
