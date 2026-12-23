import { ScrollReveal } from "@/components/motion/ScrollReveal";
import { TechnologyMarquee } from "@/components/motion/TechnologyMarquee";
import { SectionHeading } from "@/components/ui/SectionHeading";
import type { Dictionary } from "@/data/dictionaries";

export function Technologies({ copy }: { copy: Dictionary["technologies"] }) {
  return (
    <section id="technologies" className="page-section technologies-section" aria-labelledby="technologies-title">
      <span className="section-lens" aria-hidden="true" />
      <div className="section-shell">
        <SectionHeading id="technologies-title" index="02" eyebrow={copy.eyebrow} title={copy.title} />
        <ScrollReveal className="technologies-intro" variant="slide">
          <p>{copy.intro}</p>
        </ScrollReveal>
      </div>
      <TechnologyMarquee rowLabel={copy.rowLabel} dragHint={copy.dragHint} />
      <p className="technologies-more">{copy.more}</p>
    </section>
  );
}
