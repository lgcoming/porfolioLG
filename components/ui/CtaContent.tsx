import { ArrowUpRight } from "lucide-react";
import type { ReactNode } from "react";

/** Interior de una acción principal: el enlace `.primary-cta` lo pone quien la usa. */
export function CtaContent({ children }: { children: ReactNode }) {
  return (
    <>
      <span className="beam" aria-hidden="true" />
      <span>{children}</span>
      <span className="primary-cta-icon" aria-hidden="true">
        <ArrowUpRight size={18} strokeWidth={1.6} />
      </span>
    </>
  );
}
