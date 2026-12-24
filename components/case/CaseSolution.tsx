import { CaseCapture } from "@/components/case/CaseCapture";
import { ScrollReveal } from "@/components/motion/ScrollReveal";
import { ScrollScene } from "@/components/motion/ScrollScene";
import { SectionHeading } from "@/components/ui/SectionHeading";
import type { Dictionary } from "@/data/dictionaries";
import type { CaseStudy, Project } from "@/types/content";

type CaseSolutionProps = {
  project: Project;
  steps: CaseStudy["solution"];
  copy: Dictionary["caseStudy"];
};

/** La pantalla del móvil avanza mientras se leen los pasos. */
const SCREEN = [{ select: ".case-phone-page" }];
const STEP = [{ select: ".case-step-index, .case-step-rule" }];

export function CaseSolution({ project, steps, copy }: CaseSolutionProps) {
  return (
    <section className="page-section" aria-labelledby="solution-title">
      <span className="section-lens" aria-hidden="true" />
      <SectionHeading id="solution-title" index="02" eyebrow={copy.solution.eyebrow} title={copy.solution.title} />
      <ScrollScene
        className="case-solution"
        data-device={project.captured}
        property="--exit"
        from={0.4}
        to={0.86}
        endEdge="bottom"
        pieces={SCREEN}
      >
        {project.captured ? (
          <div className="case-device">
            <div className="case-phone">
              <div className="case-phone-screen">
                <div className="case-phone-page">
                  <CaseCapture
                    slug={project.slug}
                    kind="mobile"
                    alt={copy.capture.mobile.replace("{project}", project.title)}
                  />
                </div>
              </div>
              <span className="case-dimension" data-axis="x" aria-hidden="true">390</span>
              <span className="case-dimension" data-axis="y" aria-hidden="true">844</span>
            </div>
          </div>
        ) : null}
        <ol className="case-steps">
          {steps.map((step, index) => (
            <li key={step.title}>
              <ScrollReveal className="case-step" pieces={STEP}>
                <span className="case-step-rule" aria-hidden="true" />
                <span className="case-step-index" aria-hidden="true">02.{index + 1}</span>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </ScrollReveal>
            </li>
          ))}
        </ol>
      </ScrollScene>
    </section>
  );
}
