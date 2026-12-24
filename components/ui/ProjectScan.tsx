"use client";

import { useLinkStatus } from "next/link";

/** Destello que cruza la imagen al señalarla. Si la ficha tarda en abrirse, se repite hasta que llega. */
export function ProjectScan() {
  const { pending } = useLinkStatus();
  return <span className="project-scan" data-pending={pending || undefined} aria-hidden="true" />;
}
