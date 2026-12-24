import { ScrollScene } from "@/components/motion/ScrollScene";
import { SplitText } from "@/components/motion/SplitText";
import { ProjectLink } from "@/components/ui/ProjectLink";
import { ProjectMedia } from "@/components/ui/ProjectMedia";
import type { Project } from "@/types/content";

const LETTERS = [
  { select: ".split-unit", spread: 0.6 },
  { select: ".case-next-media" },
];

type CaseNextProps = {
  project: Project;
  href: string;
  index: string;
  label: string;
  cursor: string;
};

/** Salida de la ficha: el siguiente proyecto, cuya imagen viaja hasta la suya. */
export function CaseNext({ project, href, index, label, cursor }: CaseNextProps) {
  return (
    <nav className="case-next" aria-label={label}>
      <ProjectLink
        className="case-next-link"
        href={href}
        project={project}
        aria-label={`${label}: ${project.title}`}
        data-spotlight
        data-cursor={cursor}
      >
        <ScrollScene className="case-next-layout section-shell" from={0.96} to={0.6} pieces={LETTERS}>
          <span className="case-next-label"><b>{index}</b> {label}</span>
          <span className="case-next-title"><SplitText text={project.title} /></span>
          <div className="case-next-media">
            <ProjectMedia project={project} sizes="(max-width: 960px) 92vw, 440px" />
          </div>
        </ScrollScene>
      </ProjectLink>
    </nav>
  );
}
