import { ProjectBrowser } from "@/components/ui/ProjectBrowser";
import { ProjectCard } from "@/components/ui/ProjectCard";
import { SectionHeading } from "@/components/ui/SectionHeading";
import type { Dictionary } from "@/data/dictionaries";
import { projectFilters, projects } from "@/data/projects";
import type { Locale } from "@/lib/i18n";

type ProjectsProps = {
  locale: Locale;
  copy: Dictionary["projects"];
};

const filtersOf = (stack: readonly string[]) => projectFilters
  .filter(({ technologies }) => technologies.some((technology) => stack.includes(technology)))
  .map(({ label }) => label);

export function Projects({ locale, copy }: ProjectsProps) {
  return (
    <section id="projects" className="page-section projects-section" aria-labelledby="projects-title">
      <span className="section-lens" aria-hidden="true" />
      <div className="projects-shell">
        <SectionHeading id="projects-title" index="03" eyebrow={copy.eyebrow} title={copy.title} />
        <ProjectBrowser
          copy={copy.filter}
          filters={projectFilters.map(({ label }) => label)}
          cards={projects.map((project, index) => ({
            title: project.title,
            filters: filtersOf(project.stack),
            content: (
              <ProjectCard
                project={{
                  ...project,
                  description: project.description[locale],
                  imageAlt: "imageAlt" in project ? project.imageAlt[locale] : undefined,
                }}
                index={index}
                copy={copy}
              />
            ),
          }))}
        />
      </div>
    </section>
  );
}
