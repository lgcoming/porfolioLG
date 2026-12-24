import { ScrollReveal } from "@/components/motion/ScrollReveal";
import { ScrollScene } from "@/components/motion/ScrollScene";
import { SplitText } from "@/components/motion/SplitText";
import { SectionHeading } from "@/components/ui/SectionHeading";
import type { Dictionary } from "@/data/dictionaries";
import type { CaseStudy } from "@/types/content";

type CaseOutcomeProps = {
  outcome: NonNullable<CaseStudy["outcome"]>;
  copy: Dictionary["caseStudy"];
};

/** Las cifras suben a su sitio, de izquierda a derecha. */
const DIGITS = [
  { select: ".case-figure", spread: 0.5 },
  { select: ".split-unit", spread: 0.6 },
];

export function CaseOutcome({ outcome, copy }: CaseOutcomeProps) {
  return (
    <section className="page-section" aria-labelledby="outcome-title">
      <span className="section-lens" aria-hidden="true" />
      <SectionHeading id="outcome-title" index="03" eyebrow={copy.outcome.eyebrow} title={copy.outcome.title} />
      <ScrollScene as="dl" className="case-figures" from={0.94} to={0.6} pieces={DIGITS}>
        {outcome.figures.map(({ value, label }) => (
          <div className="case-figure" key={label}>
            <dt>{label}</dt>
            <dd>
              <span className="sr-only">{value}</span>
              <span aria-hidden="true"><SplitText text={value} /></span>
            </dd>
          </div>
        ))}
      </ScrollScene>
      <ScrollReveal className="case-outcome">
        <p>{outcome.text}</p>
        <small>{copy.figuresNote}</small>
      </ScrollReveal>
    </section>
  );
}
