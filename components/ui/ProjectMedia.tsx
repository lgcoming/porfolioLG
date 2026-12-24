import Image from "next/image";
import { ScrollScene } from "@/components/motion/ScrollScene";
import { SharedMedia } from "@/components/motion/SharedMedia";
import { ProjectScan } from "@/components/ui/ProjectScan";
import type { Project } from "@/types/content";

type ProjectMediaProps = {
  project: Project;
  sizes: string;
  /** Es la imagen que abre la página. */
  first?: boolean;
};

/**
 * Imagen de un proyecto en su marco. El recorrido por el viewport (`--travel`) la desplaza por
 * dentro y, al abrir la ficha, viaja hasta la captura de la web.
 */
export function ProjectMedia({ project, sizes, first = false }: ProjectMediaProps) {
  const imageFit = project.imageFit ?? "cover";
  const imageSurface = project.imageSurface ?? "dark";

  return (
    <SharedMedia slug={project.slug}>
      <div className="project-media" data-surface={imageSurface}>
        <ScrollScene
          className="project-image-wrap"
          data-fit={imageFit}
          property="--travel"
          from={1}
          to={0}
          endEdge="bottom"
          frame="parent"
        >
          <Image
            src={project.image}
            alt={project.imageAlt}
            fill
            sizes={sizes}
            loading={first ? "eager" : "lazy"}
            fetchPriority={first ? "high" : undefined}
            className="project-image"
            data-fit={imageFit}
            data-padding={project.imagePadding ?? "standard"}
            data-surface={imageSurface}
          />
        </ScrollScene>
        <span className="project-shade" aria-hidden="true" />
        <ProjectScan />
        <span className="project-curtain" aria-hidden="true" />
      </div>
    </SharedMedia>
  );
}
