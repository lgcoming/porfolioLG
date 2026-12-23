import Image from "next/image";
import { ScrollScene } from "@/components/motion/ScrollScene";
import type { Dictionary } from "@/data/dictionaries";
import type { Project } from "@/types/content";

type ProjectCardProps = {
  project: Project;
  index: number;
  copy: Dictionary["projects"];
};

/** Con la tarjeta ya en alto se retira la cortina de escaneo y llegan las tecnologías. */
const PIECES = [
  { select: ".project-curtain", delay: 0.3 },
  { select: ".project-copy li", delay: 0.42, spread: 0.33 },
];

/**
 * Tarjeta de proyecto. La entrada (`--p`) la levanta y descubre su contenido; el
 * recorrido por el viewport (`--travel`) desplaza la imagen dentro de su marco.
 */
export function ProjectCard({ project, index, copy }: ProjectCardProps) {
  const imageFit = project.imageFit ?? "cover";
  const imageSurface = project.imageSurface ?? "dark";

  return (
    <article className="project-case">
      <ScrollScene className="project-reveal" from={1} to={0.62} pieces={PIECES}>
        <a
          className="project-link"
          href={project.href}
          target="_blank"
          rel="noreferrer"
          aria-label={`${copy.viewProject} ${project.title}`}
          data-tilt
          data-cursor={copy.cursor}
        >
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
                alt={project.imageAlt ?? project.title}
                fill
                sizes="(max-width: 960px) 100vw, 50vw"
                className="project-image"
                data-fit={imageFit}
                data-padding={project.imagePadding ?? "standard"}
                data-surface={imageSurface}
              />
            </ScrollScene>
            <span className="project-shade" aria-hidden="true" />
            <span className="project-scan" aria-hidden="true" />
            <span className="project-curtain" aria-hidden="true" />
          </div>

          <div className="project-copy">
            <span className="project-index">{String(index + 1).padStart(2, "0")}</span>
            <h3>{project.title}</h3>
            <p>{project.description}</p>
            <ul aria-label={copy.stackLabel}>
              {project.stack.map((technology) => <li key={technology}>{technology}</li>)}
            </ul>
            <span className="project-cta">{copy.cta}</span>
          </div>
          <span className="project-glare" aria-hidden="true" />
        </a>
      </ScrollScene>
    </article>
  );
}
