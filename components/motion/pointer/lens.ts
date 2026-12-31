import { follow, type PointerState, type PointerStep } from "@/components/motion/pointer/shared";

const INERTIA = 120;
/** Lado de la celda de la retícula en px; coincide con `--lens-cell` en motion.css. */
const CELL = 42;
const SETTLED = 0.3;

const wrap = (value: number) => ((value % CELL) + CELL) % CELL;

/**
 * Lente que descubre una retícula tenue en el negro de las secciones. La lente sigue
 * al puntero y la retícula se contrarresta, de modo que parece fija a la página.
 */
export function createLens(pointer: PointerState): PointerStep {
  const at = { x: 0, y: 0 };
  let current: HTMLElement | null = null;
  let lens: HTMLElement | null = null;
  let origin: DOMRect | null = null;

  const measure = () => {
    const section = pointer.inside ? pointer.target?.closest("section") : null;
    lens = section?.querySelector<HTMLElement>(":scope > .section-lens") ?? null;
    origin = lens && section ? section.getBoundingClientRect() : null;
  };

  const advance = (delta: number) => {
    if (lens !== current) {
      current?.removeAttribute("data-on");
      lens?.setAttribute("data-on", "");
      current = lens;
      at.x = pointer.x;
      at.y = pointer.y;
    }
    if (!lens || !origin) return false;

    const ease = follow(delta, INERTIA);
    at.x += (pointer.x - at.x) * ease;
    at.y += (pointer.y - at.y) * ease;
    const x = at.x - origin.left;
    const y = at.y - origin.top;
    lens.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
    lens.style.setProperty("--ox", `${(-wrap(x)).toFixed(1)}px`);
    lens.style.setProperty("--oy", `${(-wrap(y)).toFixed(1)}px`);
    return Math.abs(pointer.x - at.x) + Math.abs(pointer.y - at.y) > SETTLED;
  };

  return { measure, advance };
}
