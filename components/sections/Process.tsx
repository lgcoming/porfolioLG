import { ScrollScene } from "@/components/motion/ScrollScene";
import { SectionHeading } from "@/components/ui/SectionHeading";
import type { Dictionary } from "@/data/dictionaries";
import { processSteps } from "@/data/process";
import type { Locale } from "@/lib/i18n";

type ProcessProps = {
  locale: Locale;
  copy: Dictionary["process"];
};

/** La línea se traza de principio a fin y cada paso se enciende cuando pasa por él. */
const PIECES = [
  { select: ".process-line" },
  { select: ".process-step", spread: 0.7 },
];

export function Process({ locale, copy }: ProcessProps) {
  return (
    <section id="process" className="page-section process-section" aria-labelledby="process-title">
      <span className="section-lens" aria-hidden="true" />
      <SectionHeading id="process-title" index="05" eyebrow={copy.eyebrow} title={copy.title} />
      <ScrollScene className="process" from={0.88} to={0.72} endEdge="bottom" pieces={PIECES}>
        <span className="process-line" aria-hidden="true" />
        <ol className="process-steps">
          {processSteps.map((step, index) => (
            <li className="process-step" key={step.title.es}>
              <span className="process-index" data-index={index + 1} aria-hidden="true" />
              <h3>{step.title[locale]}</h3>
              <p>{step.description[locale]}</p>
            </li>
          ))}
        </ol>
      </ScrollScene>
    </section>
  );
}
