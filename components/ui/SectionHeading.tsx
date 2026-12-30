import { DecodeText } from "@/components/motion/DecodeText";
import { ScrollScene } from "@/components/motion/ScrollScene";
import { SplitText } from "@/components/motion/SplitText";

type SectionHeadingProps = {
  /** Id del título, para `aria-labelledby` de la sección. */
  id: string;
  eyebrow: string;
  title: string;
};

const PIECES = [
  { select: ".section-meta, .section-rule" },
  { select: ".split-unit", spread: 0.6 },
];

export function SectionHeading({ id, eyebrow, title }: SectionHeadingProps) {
  return (
    <ScrollScene as="header" className="section-heading" pieces={PIECES}>
      <p className="section-meta"><DecodeText text={eyebrow} /></p>
      <h2 id={id} aria-label={title}>
        <span aria-hidden="true"><SplitText text={title} /></span>
      </h2>
      <span className="section-rule" aria-hidden="true" />
    </ScrollScene>
  );
}
