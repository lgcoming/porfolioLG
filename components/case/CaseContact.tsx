import { Magnetic } from "@/components/motion/Magnetic";
import { ScrollReveal } from "@/components/motion/ScrollReveal";
import { ScrollScene } from "@/components/motion/ScrollScene";
import { SplitText } from "@/components/motion/SplitText";
import { ContactLink } from "@/components/ui/ContactLink";
import { CtaContent } from "@/components/ui/CtaContent";

const WORDS = [{ select: ".split-unit", spread: 0.6 }];

type CaseContactProps = {
  lead: string;
  cta: string;
  /** Asunto que se propone en el formulario. */
  subject: string;
  /** Dirección de la portada, donde está el formulario. */
  home: string;
};

export function CaseContact({ lead, cta, subject, home }: CaseContactProps) {
  return (
    <section className="page-section case-contact" aria-labelledby="case-contact-title">
      <ScrollScene as="h2" id="case-contact-title" className="contact-lead" from={0.95} to={0.7} pieces={WORDS}>
        <SplitText text={lead} by="word" />
      </ScrollScene>
      <ScrollReveal>
        <Magnetic>
          <ContactLink className="primary-cta" base={home} subject={subject}>
            <CtaContent>{cta}</CtaContent>
          </ContactLink>
        </Magnetic>
      </ScrollReveal>
    </section>
  );
}
