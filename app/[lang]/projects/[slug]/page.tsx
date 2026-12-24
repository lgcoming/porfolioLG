import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CaseChallenge } from "@/components/case/CaseChallenge";
import { CaseContact } from "@/components/case/CaseContact";
import { CaseHero } from "@/components/case/CaseHero";
import { CaseNext } from "@/components/case/CaseNext";
import { CaseOutcome } from "@/components/case/CaseOutcome";
import { CaseSolution } from "@/components/case/CaseSolution";
import { PageShell } from "@/components/layout/PageShell";
import { caseStudies } from "@/data/case-studies";
import { getDictionary } from "@/data/dictionaries";
import { filtersOf, localizeProject, projects } from "@/data/projects";
import { casePath, hasLocale, inEveryLocale, localePath, type Locale } from "@/lib/i18n";
import { siteUrl } from "@/lib/site";
import type { Project } from "@/types/content";

// Solo existen las fichas de `data/projects.ts`; cualquier otra dirección devuelve 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return projects.map(({ slug }) => ({ slug }));
}

type PageProps = { params: Promise<{ lang: string; slug: string }> };

const pad = (value: number) => String(value).padStart(2, "0");

/** Reúne lo que la página y sus metadatos necesitan de un proyecto. */
async function getCase(params: PageProps["params"]) {
  const { lang, slug } = await params;
  const index = projects.findIndex((candidate) => candidate.slug === slug);
  if (!hasLocale(lang) || index === -1) notFound();
  const nextIndex = (index + 1) % projects.length;

  return {
    locale: lang,
    project: localizeProject(projects[index], lang),
    study: caseStudies[projects[index].slug][lang],
    filters: filtersOf(projects[index]),
    position: { index: pad(index + 1), total: pad(projects.length) },
    next: { project: localizeProject(projects[nextIndex], lang), index: pad(nextIndex + 1) },
    paths: inEveryLocale((locale) => casePath(locale, slug)),
  };
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale, project, study, paths } = await getCase(params);
  const { meta } = getDictionary(locale);
  const image = project.captured
    ? { url: `/projects/${project.slug}-og.jpg`, width: 1200, height: 630, alt: project.title }
    : { url: "/og-logo-lg.png", width: 1476, height: 1476, alt: "Logo LGCOMIN" };
  const title = `${project.title} — ${study.kind}`;
  const { description } = project;

  // Next.js sustituye estos bloques enteros, no los combina con los del layout.
  return {
    title,
    description,
    alternates: {
      canonical: paths[locale],
      languages: { ...paths, "x-default": paths.es },
    },
    openGraph: {
      type: "article",
      locale: meta.ogLocale,
      url: paths[locale],
      siteName: "LgComin",
      title,
      description,
      images: [image],
    },
    twitter: { card: "summary_large_image", title, description, images: [image.url] },
  };
}

const getStructuredData = (locale: Locale, project: Project, path: string, sectionName: string) => {
  const url = `${siteUrl}${path}`;
  const home = `${siteUrl}${localePath(locale)}`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": url,
        url,
        name: project.title,
        description: project.description,
        inLanguage: locale,
        isPartOf: { "@id": `${siteUrl}/#website` },
        author: { "@type": "Person", "@id": `${siteUrl}/#person`, name: "Luis Gomez", url: home },
        about: project.href ? { "@type": "WebSite", name: project.title, url: project.href } : undefined,
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "LGCOMIN", item: home },
          { "@type": "ListItem", position: 2, name: sectionName, item: `${home}#projects` },
          { "@type": "ListItem", position: 3, name: project.title },
        ],
      },
    ],
  };
};

export default async function CasePage({ params }: PageProps) {
  const { locale, project, study, filters, position, next, paths } = await getCase(params);
  const { caseStudy: copy, contact, projects: projectsCopy } = getDictionary(locale);
  const home = localePath(locale);

  return (
    <PageShell
      locale={locale}
      paths={paths}
      structuredData={getStructuredData(locale, project, paths[locale], projectsCopy.title)}
    >
      <CaseHero project={project} filters={filters} kind={study.kind} position={position} home={home} copy={copy} />
      <CaseChallenge text={study.challenge} copy={copy.challenge} />
      <CaseSolution project={project} steps={study.solution} copy={copy} />
      {study.outcome ? <CaseOutcome outcome={study.outcome} copy={copy} /> : null}
      <CaseContact
        lead={contact.lead}
        cta={copy.contact.cta}
        subject={copy.contact.subject.replace("{project}", project.title)}
        home={home}
      />
      <CaseNext
        project={next.project}
        href={casePath(locale, next.project.slug)}
        index={next.index}
        label={copy.next}
        cursor={projectsCopy.cursor}
      />
    </PageShell>
  );
}
