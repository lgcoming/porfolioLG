import { follow, type PointerState, type PointerStep } from "@/components/motion/pointer/shared";

const LOCKABLE = "a, button, input, textarea, [data-cursor]";
const IDLE_HALF = 15;
const LOCK_PADDING = 6;
const PRESS_INSET = 5;
const LABEL_OFFSET = 20;
const POSITION_INERTIA = 42;
const LABEL_INERTIA = 70;
const SETTLED = 0.2;

/**
 * Retícula de cuatro esquinas: acompaña al cursor nativo y encuadra el elemento
 * interactivo que tiene debajo. `data-cursor` añade una etiqueta (VER ↗, ARRASTRA ↔).
 */
export function createReticle(layer: HTMLElement, pointer: PointerState): PointerStep {
  const corners = Array.from(layer.querySelectorAll<HTMLElement>(".reticle-corner"));
  const label = layer.querySelector<HTMLElement>(".reticle-label");
  const box = { left: 0, top: 0, right: 0, bottom: 0 };
  const labelAt = { x: 0, y: 0 };
  let started = false;
  let locked: Element | null = null;
  let rect: DOMRect | undefined;

  const measure = () => {
    locked = pointer.inside ? pointer.target?.closest(LOCKABLE) ?? null : null;
    rect = locked?.getBoundingClientRect();
  };

  const aim = () => {
    const text = locked?.closest<HTMLElement>("[data-cursor]")?.dataset.cursor;
    layer.dataset.state = !pointer.inside ? "hidden" : locked ? "locked" : "idle";
    layer.toggleAttribute("data-label", Boolean(text));
    if (label && text && label.textContent !== text) label.textContent = text;
  };

  const advance = (delta: number) => {
    aim();
    const inset = pointer.pressed ? PRESS_INSET : 0;
    const goal = rect
      ? {
          left: rect.left - LOCK_PADDING + inset,
          top: rect.top - LOCK_PADDING + inset,
          right: rect.right + LOCK_PADDING - inset,
          bottom: rect.bottom + LOCK_PADDING - inset,
        }
      : {
          left: pointer.x - IDLE_HALF + inset,
          top: pointer.y - IDLE_HALF + inset,
          right: pointer.x + IDLE_HALF - inset,
          bottom: pointer.y + IDLE_HALF - inset,
        };

    // La primera vez aparece ya en su sitio, sin cruzar la pantalla desde la esquina.
    const ease = started ? follow(delta, POSITION_INERTIA) : 1;
    let rest = 0;
    for (const side of ["left", "top", "right", "bottom"] as const) {
      const distance = goal[side] - box[side];
      box[side] += distance * ease;
      rest = Math.max(rest, Math.abs(distance) * (1 - ease));
    }
    corners.forEach((corner, index) => {
      const x = index % 2 === 0 ? box.left : box.right;
      const y = index < 2 ? box.top : box.bottom;
      corner.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
    });

    if (label) {
      const labelEase = started ? follow(delta, LABEL_INERTIA) : 1;
      labelAt.x += (pointer.x + LABEL_OFFSET - labelAt.x) * labelEase;
      labelAt.y += (pointer.y + LABEL_OFFSET - labelAt.y) * labelEase;
      rest = Math.max(
        rest,
        Math.abs(pointer.x + LABEL_OFFSET - labelAt.x),
        Math.abs(pointer.y + LABEL_OFFSET - labelAt.y),
      );
      label.style.transform = `translate3d(${labelAt.x.toFixed(1)}px, ${labelAt.y.toFixed(1)}px, 0)`;
    }
    started = pointer.inside;
    return rest > SETTLED;
  };

  return { measure, advance };
}
