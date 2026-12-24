import { getImageProps } from "next/image";
import { captureOf, type CaptureKind } from "@/lib/captures";

type CaseCaptureProps = {
  slug: string;
  kind: CaptureKind;
  alt: string;
  /** Es la imagen que abre la página. */
  first?: boolean;
};

/**
 * Captura de la web de un proyecto. Es un `<img>` sin el `onLoad` de next/image a propósito:
 * solo así React espera a tenerla antes de hacer viajar la imagen desde la tarjeta.
 */
export function CaseCapture({ slug, kind, alt, first = false }: CaseCaptureProps) {
  const { props } = getImageProps({
    ...captureOf(slug, kind),
    alt,
    loading: first ? "eager" : "lazy",
    fetchPriority: first ? "high" : undefined,
  });
  return <picture><img {...props} alt={alt} /></picture>;
}
