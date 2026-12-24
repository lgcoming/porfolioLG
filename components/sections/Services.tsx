import { ArrowUpRight } from "lucide-react";
import { ScrollReveal } from "@/components/motion/ScrollReveal";
import { ContactLink } from "@/components/ui/ContactLink";
import { SectionHeading } from "@/components/ui/SectionHeading";
import type { Dictionary } from "@/data/dictionaries";
import { services } from "@/data/services";
import type { Locale } from "@/lib/i18n";

type ServicesProps = {
  locale: Locale;
  copy: Dictionary["services"];
};

export function Services({ locale, copy }: ServicesProps) {
  return (
    <section id="services" className="page-section services-section" aria-labelledby="services-title">
      <span className="section-lens" aria-hidden="true" />
      <SectionHeading id="services-title" index="04" eyebrow={copy.eyebrow} title={copy.title} />
      <div className="services-list">
        {services.map((service, index) => (
          <ScrollReveal
            key={service.title.es}
            className="service-reveal"
            direction={index % 2 === 0 ? -1 : 1}
            variant="slide"
            delay={(index % 3) * 0.018}
          >
            <ContactLink
              className="service-row"
              base=""
              subject={"openEnded" in service ? undefined : service.title[locale]}
              data-spotlight
            >
              <span className="service-index">{String(index + 1).padStart(2, "0")}</span>
              <h3><span>{service.title[locale]}</span></h3>
              <p>{service.description[locale]}</p>
              <span className="service-arrow" aria-hidden="true">
                <ArrowUpRight size={23} strokeWidth={1.35} />
              </span>
            </ContactLink>
          </ScrollReveal>
        ))}
      </div>
    </section>
  );
}
