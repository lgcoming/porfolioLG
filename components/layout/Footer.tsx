import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { ScrollScene } from "@/components/motion/ScrollScene";
import { SplitText } from "@/components/motion/SplitText";
import { contactDetails } from "@/data/contact";
import type { Dictionary } from "@/data/dictionaries";

const links = [
  { label: "LinkedIn", href: contactDetails.linkedinUrl, external: true },
  { label: "GitHub", href: contactDetails.githubUrl, external: true },
  { label: "Email", href: `mailto:${contactDetails.email}`, external: false },
  { label: "WhatsApp", href: contactDetails.whatsappUrl, external: true },
];

const LETTERS = [{ select: ".split-unit", spread: 0.6 }];

export function Footer({ copy }: { copy: Dictionary["footer"] }) {
  const year = new Date().getFullYear();

  return (
    <footer className="site-footer">
      <ScrollScene className="footer-wordmark" from={1} to={0.7} pieces={LETTERS} aria-hidden="true">
        <SplitText text="LGCOMIN" />
      </ScrollScene>

      <div className="footer-bar">
        <a className="footer-brand" href="#hero" aria-label={copy.home}>
          <Image src="/logo-lg-blanco.png" alt="LG" width={32} height={32} />
        </a>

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
