import { ScrollScene } from "@/components/motion/ScrollScene";
import { RichText } from "@/components/ui/RichText";
import { SectionHeading } from "@/components/ui/SectionHeading";
import type { Dictionary } from "@/data/dictionaries";

/** Las palabras se encienden de una en una, al ritmo de lectura. */
const WORDS = [{ select: ".split-unit", spread: 0.74 }];

type CaseChallengeProps = {
  text: string;
  copy: Dictionary["caseStudy"]["challenge"];
};

export function CaseChallenge({ text, copy }: CaseChallengeProps) {
  return (
    <section className="page-section" aria-labelledby="challenge-title">
      <span className="section-lens" aria-hidden="true" />
      <SectionHeading id="challenge-title" index="01" eyebrow={copy.eyebrow} title={copy.title} />
      <ScrollScene as="p" className="case-lead reading" from={0.92} to={0.72} endEdge="bottom" pieces={WORDS}>
        <RichText content={[text]} split />
      </ScrollScene>
    </section>
  );
}
