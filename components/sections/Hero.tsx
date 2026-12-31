import { ArrowDown } from "lucide-react";
import type { CSSProperties } from "react";
import { DecodeText } from "@/components/motion/DecodeText";
import { HeroCoordinates } from "@/components/motion/HeroCoordinates";
import { HeroField } from "@/components/motion/HeroField";
import { Magnetic } from "@/components/motion/Magnetic";
import { PaintedLayer } from "@/components/motion/PaintedLayer";
import { ScrollScene } from "@/components/motion/ScrollScene";
import { TypewriterName } from "@/components/motion/TypewriterName";
import { CtaContent } from "@/components/ui/CtaContent";
import { RichText } from "@/components/ui/RichText";
import type { Dictionary } from "@/data/dictionaries";

const NAME = "Luis Gómez";

/** Capas que se separan al dejar atrás el hero, y el título, que separa sus letras. */
const LAYERS = [{ select: ".hero-field-layer, .hero-grid, .hero-content, h1, .scroll-cue, .hero-coordinate" }];

/** Instante (ms) en que cada elemento entra en la secuencia inicial. */
const enterAt = (delay: number) => ({ "--d": delay }) as CSSProperties;

export function Hero({ copy }: { copy: Dictionary["hero"] }) {
  return (
    <ScrollScene
      as="section"
      id="hero"
      className="hero-section"
      aria-labelledby="hero-title"
      property="--exit"
      from={0}
      to={0}
      endEdge="bottom"
      pieces={LAYERS}
    >
      <div className="hero-field-layer">
        <HeroField stars ignite />
      </div>
      <PaintedLayer className="hero-grid" backdrop="grid" />
      <PaintedLayer className="hero-vignette" backdrop="vignette" />

      <div className="hero-content">
        <p className="hero-kicker" data-enter style={enterAt(420)}>
          <DecodeText text={copy.kicker} trigger="enter" />
        </p>
        <h1 id="hero-title" aria-label={NAME}><TypewriterName name={NAME} /></h1>
        <h2 data-enter style={enterAt(1180)}>
          <DecodeText text={copy.role} trigger="enter" />
        </h2>
        <p className="hero-description" style={enterAt(1240)}>
          <RichText content={copy.description} split />
        </p>
        <div className="hero-actions">
          <div data-enter style={enterAt(1620)}>
            <Magnetic>
              <a className="primary-cta" href="#projects">
                <CtaContent>{copy.primaryCta}</CtaContent>
              </a>
            </Magnetic>
          </div>
          <a className="text-link" href="#contact" data-enter style={enterAt(1740)}>
            {copy.secondaryCta} <span>↗</span>
          </a>
        </div>
      </div>

      <a className="scroll-cue" href="#about" aria-label={copy.scrollCue} data-enter="fade" style={enterAt(2000)}>
        <span>SCROLL</span>
        <ArrowDown aria-hidden="true" size={17} />
      </a>
      <HeroCoordinates />
    </ScrollScene>
  );
}
