"use client";

import { ArrowUp } from "lucide-react";
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useScroll,
  useTransform,
  type MotionStyle,
} from "motion/react";
import { useRef, useState } from "react";
import { prefersReducedMotion } from "@/lib/motion/media";

const SHOW_AT_PROGRESS = 0.3;
/** Pasos en los que avanza el borde: suficientes para verse continuo sin repintar en cada fotograma. */
const PROGRESS_STEPS = 208;

export function BackToTop({ label }: { label: string }) {
  const { scrollYProgress } = useScroll();
  const progress = useTransform(scrollYProgress, (value) => Math.round(value * PROGRESS_STEPS) / PROGRESS_STEPS);
  const visibleRef = useRef(false);
  const [isVisible, setIsVisible] = useState(false);

  useMotionValueEvent(scrollYProgress, "change", (value) => {
    const nextVisible = value >= SHOW_AT_PROGRESS;
    if (visibleRef.current === nextVisible) return;

    visibleRef.current = nextVisible;
    setIsVisible(nextVisible);
  });

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? "auto" : "smooth" });
  };

  return (
    <AnimatePresence initial={false}>
      {isVisible ? (
        <motion.button
          className="back-to-top"
          type="button"
          aria-label={label}
          title={label}
          onClick={scrollToTop}
          style={{ "--progress": progress } as MotionStyle}
          initial={{ opacity: 0, y: 14, scale: 0.88 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 10, scale: 0.9 }}
          whileTap={{ scale: 0.93 }}
          transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
        >
          <ArrowUp className="back-to-top-arrow" aria-hidden="true" strokeWidth={1.7} />
        </motion.button>
      ) : null}
    </AnimatePresence>
  );
}
