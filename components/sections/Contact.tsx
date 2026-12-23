import { HeroField } from "@/components/motion/HeroField";
import { ScrollReveal } from "@/components/motion/ScrollReveal";
import { ScrollScene } from "@/components/motion/ScrollScene";
import { SplitText } from "@/components/motion/SplitText";
import { ContactActions } from "@/components/ui/ContactActions";
import { ContactForm } from "@/components/ui/ContactForm";
import { CopyButton } from "@/components/ui/CopyButton";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { contactDetails } from "@/data/contact";
import type { Dictionary } from "@/data/dictionaries";
import type { Locale } from "@/lib/i18n";

const WORDS = [{ select: ".split-unit", spread: 0.6 }];
const FORM = [{ select: ".contact-form" }];

type ContactProps = {
  locale: Locale;
  copy: Dictionary["contact"];
};

export function Contact({ locale, copy }: ContactProps) {
  return (
    <section id="contact" className="page-section contact-section" aria-labelledby="contact-title">
      <div className="section-constellation" aria-hidden="true">
        <HeroField density={0.72} />
      </div>
      <span className="orbit contact-orbit-one" aria-hidden="true"><i /></span>
      <span className="orbit contact-orbit-two" aria-hidden="true"><i /></span>
      <div className="contact-shell">
        <SectionHeading id="contact-title" index="05" eyebrow={copy.eyebrow} title={copy.title} />
        <div className="contact-layout">
          <ScrollReveal className="contact-copy" direction={-1} variant="slide">
            <ScrollScene as="p" className="contact-lead" from={0.95} to={0.7} pieces={WORDS}>
              <SplitText text={copy.lead} by="word" />
            </ScrollScene>
            <p>{copy.body}</p>
            <div className="contact-email-row">
              <a className="contact-email" href={`mailto:${contactDetails.email}`}>
                {contactDetails.email} ↗
              </a>
              <CopyButton value={contactDetails.email} copy={copy.copyEmail} />
            </div>
            <ContactActions whatsappLabel={copy.whatsapp} />
          </ScrollReveal>
          <ScrollReveal className="contact-form-wrap" variant="scale" delay={0.04} pieces={FORM}>
            <ContactForm locale={locale} copy={copy.form} />
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
}
