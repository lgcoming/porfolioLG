"use client";

import { getImageProps } from "next/image";
import Link from "next/link";
import { useEffect, useRef, type ComponentProps } from "react";
import { preload } from "react-dom";
import { openingOf } from "@/lib/captures";
import type { Project } from "@/types/content";

/** Tiempo parado encima a partir del cual se da por hecho el interés, y no que solo se pasa. */
const DWELL_MS = 90;

function preloadOpening(project: Project) {
  const { props } = getImageProps({ ...openingOf(project), alt: "" });
  preload(props.src, { as: "image", imageSrcSet: props.srcSet, imageSizes: props.sizes, fetchPriority: "high" });
}

type ProjectLinkProps = ComponentProps<typeof Link> & {
  project: Project;
};

/** Enlace a una ficha. Con el puntero o el foco encima adelanta la imagen que la abre, que es a donde viaja la de la tarjeta. */
export function ProjectLink({ project, ...props }: ProjectLinkProps) {
  const timerRef = useRef(0);
  const cancel = () => window.clearTimeout(timerRef.current);
  const anticipate = () => {
    cancel();
    timerRef.current = window.setTimeout(preloadOpening, DWELL_MS, project);
  };
  useEffect(() => cancel, []);

  return (
    <Link
      {...props}
      onPointerEnter={anticipate}
      onPointerLeave={cancel}
      onFocus={anticipate}
      onBlur={cancel}
    />
  );
}
