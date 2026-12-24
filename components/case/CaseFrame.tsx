import { CaseCapture } from "@/components/case/CaseCapture";
import { ScrollScene } from "@/components/motion/ScrollScene";
import { SharedMedia } from "@/components/motion/SharedMedia";
import { ProjectMedia } from "@/components/ui/ProjectMedia";
import { openingOf } from "@/lib/captures";
import type { Project } from "@/types/content";

type CaseFrameProps = {
  project: Project;
  alt: string;
};

const hostOf = (href: string) => new URL(href).host.replace(/^www\./, "");

/**
 * La web del proyecto en una ventana. Su contenido avanza con el scroll de la página, como si
 * se estuviera recorriendo. Es el destino de la imagen que sale de la tarjeta.
 */
export function CaseFrame({ project, alt }: CaseFrameProps) {
  // Sin capturas, la ventana muestra la imagen de la tarjeta.
  if (!project.captured) {
    return (
      <div className="case-cover">
        <ProjectMedia project={project} sizes={openingOf(project).sizes} first />
      </div>
    );
  }

  return (
    <SharedMedia slug={project.slug}>
      <div className="case-frame">
        <div className="case-frame-bar" aria-hidden="true">
          <span>{project.href ? hostOf(project.href) : project.title}</span>
          <span>1440 × 900</span>
        </div>
        <div className="case-view">
          <ScrollScene
            className="case-page"
            property="--exit"
            from={0.56}
            to={0.16}
            endEdge="bottom"
            frame="parent"
            fromZero
          >
            <CaseCapture slug={project.slug} kind="desktop" alt={alt} first />
          </ScrollScene>
        </div>
      </div>
    </SharedMedia>
  );
}
