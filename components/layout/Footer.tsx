import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { ScrollScene } from "@/components/motion/ScrollScene";
import { SplitText } from "@/components/motion/SplitText";
import { SectionLink } from "@/components/ui/SectionLink";
import { contactDetails } from "@/data/contact";
import type { Dictionary } from "@/data/dictionaries";

const links = [
  { label: "LinkedIn", href: contactDetails.linkedinUrl, external: true },
  { label: "GitHub", href: contactDetails.githubUrl, external: true },
  { label: "Email", href: `mailto:${contactDetails.email}`, external: false },
  { label: "WhatsApp", href: contactDetails.whatsappUrl, external: true },
];

const LETTERS = [{ select: ".split-unit", spread: 0.6 }];

type FooterProps = {
  copy: Dictionary["footer"];
  /** Dirección de la portada cuando se está en otra página; vacía dentro de ella. */
  base: string;
  /** Reserva sitio al final de la página para el botón fijo del asistente. */
  hasAssistant: boolean;
};

export function Footer({ copy, base, hasAssistant }: FooterProps) {
  const year = new Date().getFullYear();

  return (
    <footer className="site-footer" data-assistant={hasAssistant || undefined}>
      <ScrollScene className="footer-wordmark" from={1} to={0.7} pieces={LETTERS} aria-hidden="true">
        <SplitText text="LGCOMIN" />
      </ScrollScene>

      <div className="footer-bar">
        <SectionLink className="footer-brand" hash="#hero" base={base} aria-label={copy.home}>
          <Image src="/logo-lg-blanco.png" alt="LG" width={32} height={32} />
        </SectionLink>

        <p className="footer-copy">© {year} LGCOMIN / {copy.rights}</p>

        <div className="footer-social">
          {links.map(({ label, href, external }) => (
            <a
              key={label}
              href={href}
              target={external ? "_blank" : undefined}
              rel={external ? "noreferrer" : undefined}
            >
              {label} {external ? <ArrowUpRight aria-hidden="true" size={13} /> : null}
            </a>
          ))}
        </div>
      </div>
    </footer>
  );
}
