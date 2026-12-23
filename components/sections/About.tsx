import Image from "next/image";
import { DecodeText } from "@/components/motion/DecodeText";
import { ScrollReveal } from "@/components/motion/ScrollReveal";
import { ScrollScene } from "@/components/motion/ScrollScene";
import { RichText } from "@/components/ui/RichText";
import { SectionHeading } from "@/components/ui/SectionHeading";
import type { Dictionary } from "@/data/dictionaries";

/** Las palabras de la frase se encienden de una en una, al ritmo de lectura. */
const WORDS = [{ select: ".split-unit", spread: 0.74 }];
/** El subrayado de los términos destacados se traza mientras entra su párrafo. */
const HIGHLIGHTS = [{ select: "strong" }];
const MARK = [{ select: ".orbit, img" }];

export function About({ copy }: { copy: Dictionary["about"] }) {
  return (
    <section id="about" className="page-section about-section" aria-labelledby="about-title">
      <span className="section-lens" aria-hidden="true" />
      <SectionHeading id="about-title" index="01" eyebrow={copy.eyebrow} title={copy.title} />

      <div className="about-layout">
        <ScrollReveal className="about-statement" direction={-1} variant="slide">
          <ScrollScene as="p" className="reading" from={0.95} to={0.76} endEdge="bottom" pieces={WORDS}>
            <RichText content={copy.statement} split />
          </ScrollScene>
          <span><DecodeText text={copy.tagline} /></span>
        </ScrollReveal>

        <div className="about-copy">
          {copy.bio.map((paragraph, index) => (
            <ScrollReveal key={index} delay={0.04 * index} pieces={HIGHLIGHTS}>
              <p>
                <RichText content={paragraph} />
              </p>
            </ScrollReveal>
          ))}
        </div>

        <ScrollReveal className="about-quote" variant="slide">
          <span aria-hidden="true">“</span>
          <blockquote>{copy.quote}</blockquote>
        </ScrollReveal>

        <ScrollScene
          className="about-mark"
          property="--travel"
          from={1}
          to={0}
          endEdge="bottom"
          pieces={MARK}
          aria-hidden="true"
        >
          <span className="orbit orbit-outer"><i /></span>
          <span className="orbit orbit-inner"><i /></span>
          <Image src="/logo-lg-blanco.png" alt="" width={134} height={134} />
        </ScrollScene>
      </div>
    </section>
  );
}
