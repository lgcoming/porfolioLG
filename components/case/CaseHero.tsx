import type { CSSProperties } from "react";
import { CaseArrival } from "@/components/case/CaseArrival";
import { CaseFrame } from "@/components/case/CaseFrame";
import { HeroField } from "@/components/motion/HeroField";
import { Magnetic } from "@/components/motion/Magnetic";
import { SplitText } from "@/components/motion/SplitText";
import { CtaContent } from "@/components/ui/CtaContent";
import { SectionLink } from "@/components/ui/SectionLink";
import type { Dictionary } from "@/data/dictionaries";
import { filtersOf } from "@/data/projects";
import type { Project } from "@/types/content";

type CaseHeroProps = {
  project: Project;
  filters: ReturnType<typeof filtersOf>;
  kind: string;
  /** Posición entre todos los proyectos: «04» de «12». */
  position: { index: string; total: string };
  /** Dirección de la portada. */
  home: string;
  copy: Dictionary["caseStudy"];
};

/** Instante (ms) en que entra cada bloque. */
const enterAt = (delay: number) => ({ "--d": delay }) as CSSProperties;

/** Letras que aún se leen grandes en una sola línea de móvil. */
const NARROW_LINE = 13;

/**
 * El nombre se ajusta al ancho sea cual sea su largo: su tamaño sale de las letras que tienen
 * que caber en una línea. En móvil los largos parten por palabras, y manda la mayor.
 */
const fitTitle = (title: string) => ({
  "--letters-wide": title.length,
  "--letters-narrow": title.length <= NARROW_LINE
    ? title.length
    : Math.max(...title.split(" ").map((word) => word.length)),
}) as CSSProperties;

export function CaseHero({ project, filters, kind, position, home, copy }: CaseHeroProps) {
  return (
    <CaseArrival filters={filters}>
      <div className="section-constellation case-constellation" aria-hidden="true">
        <HeroField density={0.8} stars />
      </div>
      <div className="section-shell">
        <div className="case-topline" data-enter="fade" style={enterAt(120)}>
          <SectionLink className="case-back" hash={`#${project.slug}`} base={home}>
            <span aria-hidden="true">←</span> {copy.back}
          </SectionLink>
          <span><b>{position.index}</b> / {position.total}</span>
        </div>

        <h1 id="case-title" className="case-title" aria-label={project.title} style={fitTitle(project.title)}>
          <span aria-hidden="true"><SplitText text={project.title} indexed /></span>
        </h1>

        <div className="case-summary">
          <div data-enter style={enterAt(420)}>
            <p className="case-description">{project.description}</p>
            {project.href ? (
              <Magnetic className="case-visit">
                <a className="primary-cta" href={project.href} target="_blank" rel="noreferrer">
                  <CtaContent>{copy.visit}</CtaContent>
                </a>
              </Magnetic>
            ) : null}
          </div>
          <dl className="case-facts" data-enter style={enterAt(520)}>
            <div>
              <dt>{copy.facts.kind}</dt>
              <dd>
                {kind}
                {project.own ? <span className="case-own">{copy.own}</span> : null}
              </dd>
            </div>
            <div>
              <dt>{copy.facts.stack}</dt>
              <dd>
                <ul>{project.stack.map((technology) => <li key={technology}>{technology}</li>)}</ul>
              </dd>
            </div>
          </dl>
        </div>

        <CaseFrame project={project} alt={copy.capture.desktop.replace("{project}", project.title)} />
      </div>
    </CaseArrival>
  );
}
