import { ProjectBrowser } from "@/components/ui/ProjectBrowser";
import { ProjectCard } from "@/components/ui/ProjectCard";
import { SectionHeading } from "@/components/ui/SectionHeading";
import type { Dictionary } from "@/data/dictionaries";
import { filtersOf, localizeProject, projectFilters, projects } from "@/data/projects";
import { casePath, type Locale } from "@/lib/i18n";

type ProjectsProps = {
  locale: Locale;
  copy: Dictionary["projects"];
};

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
            slug: project.slug,
            filters: filtersOf(project),
            content: (
              <ProjectCard
                project={localizeProject(project, locale)}
                href={casePath(locale, project.slug)}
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
