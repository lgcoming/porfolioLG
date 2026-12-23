import { DecodeText } from "@/components/motion/DecodeText";
import { ScrollScene } from "@/components/motion/ScrollScene";
import { SplitText } from "@/components/motion/SplitText";

type SectionHeadingProps = {
  /** Id del título, para `aria-labelledby` de la sección. */
  id: string;
  index: string;
  eyebrow: string;
  title: string;
};

const PIECES = [
  { select: ".section-meta, .section-rule, .section-ghost" },
  { select: ".split-unit", spread: 0.6 },
];

export function SectionHeading({ id, index, eyebrow, title }: SectionHeadingProps) {
  return (
    <ScrollScene as="header" className="section-heading" pieces={PIECES}>
      <div className="section-meta">
        <span>{index}</span>
        <span><DecodeText text={eyebrow} /></span>
      </div>
      <h2 id={id} aria-label={title}>
        <span aria-hidden="true"><SplitText text={title} /></span>
      </h2>
      <span className="section-rule" aria-hidden="true" />
      <span className="section-ghost" data-index={index} aria-hidden="true" />
    </ScrollScene>
  );
}
