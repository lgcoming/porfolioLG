"use client";

import type { ComponentProps } from "react";
import { SectionLink } from "@/components/ui/SectionLink";
import { requestSubject } from "@/lib/contact-subject";

type ContactLinkProps = Omit<ComponentProps<typeof SectionLink>, "hash" | "onClick"> & {
  /** Asunto que se propone en el formulario; sin él solo se navega. */
  subject?: string;
};

/** Lleva a contacto y deja escrito de qué se quiere hablar. */
export function ContactLink({ subject, ...props }: ContactLinkProps) {
  return (
    <SectionLink
      {...props}
      hash="#contact"
      onClick={() => {
        if (subject) requestSubject(subject);
      }}
    />
  );
}
