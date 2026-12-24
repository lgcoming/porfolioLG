"use client";

import {
  Fragment,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type AnimationEvent,
  type CSSProperties,
} from "react";
import { isIntroSeen, markIntroSeen } from "@/lib/motion/intro";
import { hasFinePointer, prefersReducedMotion } from "@/lib/motion/media";
import { emitPulseFrom } from "@/lib/motion/pulse";

const KEYSTROKE_DELAYS = [112, 86, 124, 74, 138, 92, 118, 78, 106, 84];
// La primera vez empieza cuando el sello del logo ya vuela hacia la cabecera.
const FIRST_KEY_MS = 640;
const REPLAY_KEY_MS = 320;
const INTRO_MS = 2900;
/** Distancia (en alturas de letra) a la que una letra nota el puntero. */
const PROXIMITY = 1.5;

const keystrokeAt = (index: number) => {
  let at = 0;
  for (let key = 1; key <= index; key += 1) at += KEYSTROKE_DELAYS[key % KEYSTROKE_DELAYS.length];
  return at;
};

/** Letras agrupadas por palabra; cada una sabe cuándo se pulsa y cuánto retiene el cursor. */
function toKeys(name: string) {
  return name.split(" ").map((word, wordIndex, words) => {
    const offset = words.slice(0, wordIndex).reduce((sum, previous) => sum + previous.length + 1, 0);
    return Array.from(word, (character, position) => {
      const index = offset + position;
      const next = position === word.length - 1 ? index + 2 : index + 1;
      const at = keystrokeAt(index);
      return { character, index, at, hold: index === name.length - 1 ? 0 : keystrokeAt(next) - at };
    });
  });
}

/** Las letras cercanas al puntero se levantan y se encienden como teclas. */
function trackProximity(live: HTMLElement) {
  const section = live.closest("section");
  if (!section || !hasFinePointer() || prefersReducedMotion()) return () => {};
  const keys = Array.from(live.querySelectorAll<HTMLElement>(".typing-key"));
  const energy = keys.map(() => 0);
  let pointer: { x: number; y: number } | null = null;
  let frame = 0;
  let last = 0;

  const step = (now: number) => {
    const ease = 1 - Math.exp(-Math.min(now - last, 48) / 90);
    last = now;
    const boxes = pointer ? keys.map((key) => key.getBoundingClientRect()) : [];
    let moving = false;
    keys.forEach((key, index) => {
      const box = boxes[index];
      const distance = pointer && box
        ? Math.hypot(box.left + box.width / 2 - pointer.x, box.top + box.height / 2 - pointer.y)
          / (box.height * PROXIMITY)
        : 1;
      const goal = Math.max(0, 1 - distance);
      const next = energy[index] + (goal - energy[index]) * ease;
      if (Math.abs(next - energy[index]) < 0.002) return;
      energy[index] = next;
      key.style.setProperty("--near", next.toFixed(3));
      moving = true;
    });
    frame = moving ? requestAnimationFrame(step) : 0;
  };

  const wake = () => {
    if (frame) return;
    last = performance.now() - 16;
    frame = requestAnimationFrame(step);
  };
  const onMove = (event: PointerEvent) => {
    pointer = { x: event.clientX, y: event.clientY };
    wake();
  };
  const onLeave = () => {
    pointer = null;
    wake();
  };

  section.addEventListener("pointermove", onMove, { passive: true });
  section.addEventListener("pointerleave", onLeave);
  return () => {
    cancelAnimationFrame(frame);
    section.removeEventListener("pointermove", onMove);
    section.removeEventListener("pointerleave", onLeave);
  };
}

/**
 * Nombre escrito tecla a tecla. La secuencia es CSS (ver motion.css): empieza con el
 * primer pintado, sin esperar a la hidratación, y cada pulsación lanza un pulso a la red.
 */
export function TypewriterName({ name }: { name: string }) {
  const liveRef = useRef<HTMLSpanElement>(null);
  const [run, setRun] = useState(0);

  // Antes de pintar: ya vista en esta visita, o la página se abre a media lectura. Al llegar
  // desde una ficha el scroll aún no está colocado, y lo que cuenta es la sección pedida.
  useLayoutEffect(() => {
    const { hash } = window.location;
    const startsBelow = (hash && hash !== "#hero") || window.scrollY > window.innerHeight / 2;
    if (isIntroSeen() || startsBelow) {
      markIntroSeen();
      return;
    }
    const timer = window.setTimeout(markIntroSeen, INTRO_MS);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    const onHashChange = () => {
      if (window.location.hash === "#hero" || window.location.hash === "") setRun((count) => count + 1);
    };
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  useEffect(() => (liveRef.current ? trackProximity(liveRef.current) : undefined), [run]);

  const onAnimationStart = (event: AnimationEvent<HTMLSpanElement>) => {
    if (event.animationName === "key-press") emitPulseFrom(event.target as Element, 0.3);
  };

  return (
    <span className="typing-name" aria-hidden="true">
      <span
        ref={liveRef}
        className="typing-live"
        key={run}
        data-replay={run > 0}
        style={{ "--start": `${run > 0 ? REPLAY_KEY_MS : FIRST_KEY_MS}ms` } as CSSProperties}
        onAnimationStart={onAnimationStart}
      >
        {toKeys(name).map((keys, wordIndex) => (
          <Fragment key={wordIndex}>
            {wordIndex > 0 ? " " : null}
            <span className="split-word">
              {keys.map(({ character, index, at, hold }) => (
                <span
                  className="typing-key"
                  data-last={hold === 0 ? true : undefined}
                  style={{ "--i": index, "--at": `${at}ms`, "--hold": `${hold}ms` } as CSSProperties}
                  key={index}
                >
                  {character}
                </span>
              ))}
            </span>
          </Fragment>
        ))}
      </span>
    </span>
  );
}
