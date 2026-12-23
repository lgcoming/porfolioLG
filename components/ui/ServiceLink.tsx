"use client";

import type { ReactNode } from "react";
import { subjectRequests } from "@/lib/contact-subject";

type ServiceLinkProps = {
  /** Asunto que se propone en el formulario; sin él solo se navega. */
  subject?: string;
  children: ReactNode;
};

/** Fila de servicio: lleva a contacto y deja escrito de qué servicio se quiere hablar. */
export function ServiceLink({ subject, children }: ServiceLinkProps) {
  return (
    <a
      className="service-row"
      href="#contact"
      data-spotlight
      onClick={() => {
        if (subject) subjectRequests.emit(subject);
      }}
    >
      {children}
    </a>
  );
}
