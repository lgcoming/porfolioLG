import { ScrollScene } from "@/components/motion/ScrollScene";
import { ProjectLink } from "@/components/ui/ProjectLink";
import { ProjectMedia } from "@/components/ui/ProjectMedia";
import type { Dictionary } from "@/data/dictionaries";
import type { Project } from "@/types/content";

type ProjectCardProps = {
  project: Project;
  /** Dirección de su ficha. */
  href: string;
  copy: Dictionary["projects"];
};

/** Con la tarjeta ya en alto se retira la cortina de escaneo y llegan las tecnologías. */
const PIECES = [
  { select: ".project-curtain", delay: 0.3 },
  { select: ".project-copy li", delay: 0.42, spread: 0.33 },
];

/** Tarjeta de proyecto. La entrada (`--p`) la levanta y descubre su contenido. */
export function ProjectCard({ project, href, copy }: ProjectCardProps) {
  return (
    <ScrollScene className="project-reveal" from={1} to={0.62} pieces={PIECES}>
      <ProjectLink
        className="project-link"
        href={href}
        project={project}
        aria-label={`${copy.viewProject} ${project.title}`}
        data-tilt
        data-cursor={copy.cursor}
      >
        <ProjectMedia project={project} sizes="(max-width: 960px) 100vw, 50vw" />
        <div className="project-copy">
          <h3>{project.title}</h3>
          <p>{project.description}</p>
          <ul aria-label={copy.stackLabel}>
            {project.stack.map((technology) => <li key={technology}>{technology}</li>)}
          </ul>
          <span className="project-cta">{copy.cta}</span>
        </div>
        <span className="project-glare" aria-hidden="true" />
      </ProjectLink>
    </ScrollScene>
  );
}
