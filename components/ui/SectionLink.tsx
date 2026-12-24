import Link from "next/link";
import type { ComponentProps } from "react";

type SectionLinkProps = Omit<ComponentProps<"a">, "href"> & {
  hash: `#${string}`;
  /** Dirección de la portada, que es donde están las secciones. Vacía si ya se está en ella. */
  base: string;
};

/**
 * Enlace a una sección de la portada: ancla nativa dentro de ella y navegación desde las demás
 * páginas. El hero es el principio de la página, así que desde fuera basta con su dirección.
 */
export function SectionLink({ hash, base, ...props }: SectionLinkProps) {
  if (!base) return <a {...props} href={hash} />;
  return <Link {...props} href={hash === "#hero" ? base : `${base}${hash}`} />;
}
