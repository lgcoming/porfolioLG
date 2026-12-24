"use client";

import { MotionConfig, motion } from "motion/react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { ScrollScene } from "@/components/motion/ScrollScene";
import type { Dictionary } from "@/data/dictionaries";
import { dismissPieces, holdPieces } from "@/lib/motion/reflow";
import { rememberedFilter, rememberFilter } from "@/lib/project-filter";

const CHIPS = [{ select: ".filter-chip", spread: 0.5 }];
const MARKER_SPRING = { type: "spring", stiffness: 420, damping: 36 } as const;

type BrowsableCard = {
  /** Ancla de la tarjeta: a ella se vuelve desde la ficha. */
  slug: string;
  /** Filtros en los que aparece. */
  filters: string[];
  content: ReactNode;
};

type ProjectBrowserProps = {
  cards: BrowsableCard[];
  filters: string[];
  copy: Dictionary["projects"]["filter"];
};

const belongs = (card: BrowsableCard, filter: string | null) => !filter || card.filters.includes(filter);

/**
 * Rejilla de proyectos con filtro por tecnología. Las tarjetas siguen montadas y solo se
 * ocultan, así conservan su imagen, su escena de scroll y su respuesta al puntero.
 */
export function ProjectBrowser({ cards, filters, copy }: ProjectBrowserProps) {
  const listRef = useRef<HTMLDivElement>(null);
  const turnRef = useRef(0);
  // El botón responde al instante; la rejilla cambia cuando se han apagado las que salen.
  const [selected, setSelected] = useState(rememberedFilter);
  const [applied, setApplied] = useState(rememberedFilter);

  useEffect(() => rememberFilter(selected), [selected]);

  const choose = async (filter: string | null) => {
    // Pulsar el filtro activo vuelve a mostrarlos todos.
    const next = filter === selected ? null : filter;
    if (next === selected || !listRef.current) return;
    setSelected(next);

    turnRef.current += 1;
    const turn = turnRef.current;
    const elements = Array.from(listRef.current.children) as HTMLElement[];
    await dismissPieces(elements.filter((_, index) => !belongs(cards[index], next)));
    // Si entretanto se ha elegido otro filtro, manda el último.
    if (turn !== turnRef.current) return;
    const settle = holdPieces(elements);
    flushSync(() => setApplied(next));
    settle();
  };

  return (
    <MotionConfig reducedMotion="user">
      <ScrollScene className="project-filter" role="group" aria-label={copy.label} pieces={CHIPS}>
        {[null, ...filters].map((filter) => (
          <button
            key={filter}
            className="filter-chip"
            type="button"
            aria-pressed={filter === selected}
            onClick={() => choose(filter)}
          >
            {filter === selected ? (
              <motion.span className="filter-marker" layoutId="filter-marker" transition={MARKER_SPRING} />
            ) : null}
            <span className="filter-label">{filter ?? copy.all}</span>
            <span className="filter-count" aria-hidden="true">
              {cards.filter((card) => belongs(card, filter)).length}
            </span>
          </button>
        ))}
      </ScrollScene>
      <p className="sr-only" aria-live="polite">
        {copy.status} {cards.filter((card) => belongs(card, applied)).length}
      </p>

      <div className="projects-list" ref={listRef}>
        {cards.map((card) => (
          <article className="project-case" id={card.slug} key={card.slug} hidden={!belongs(card, applied)}>
            {card.content}
          </article>
        ))}
      </div>
    </MotionConfig>
  );
}
