import { notFound } from "next/navigation";
import { PageShell } from "@/components/layout/PageShell";
import { About } from "@/components/sections/About";
import { Contact } from "@/components/sections/Contact";
import { Hero } from "@/components/sections/Hero";
import { Process } from "@/components/sections/Process";
import { Projects } from "@/components/sections/Projects";
import { Services } from "@/components/sections/Services";
import { Technologies } from "@/components/sections/Technologies";
import { contactDetails } from "@/data/contact";
import { getDictionary } from "@/data/dictionaries";
import { hasLocale, inEveryLocale, localePath, type Locale } from "@/lib/i18n";
import { siteUrl } from "@/lib/site";

const knowsAbout: Record<Locale, string[]> = {
  es: ["Desarrollo web", "Inteligencia artificial", "Automatización"],
  en: ["Web development", "Artificial intelligence", "Automation"],
};

const getStructuredData = (locale: Locale) => {
  const url = `${siteUrl}${localePath(locale)}`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person",
        "@id": `${siteUrl}/#person`,
        name: "Luis Gomez",
        url,
        image: `${siteUrl}/og-logo-lg.png`,
        jobTitle: "Full Stack Developer",
        sameAs: [contactDetails.linkedinUrl, contactDetails.githubUrl],
        knowsAbout: knowsAbout[locale],
      },
      {
        "@type": "WebSite",
        "@id": `${siteUrl}/#website`,
        url,
        name: "LGCOMIN",
        inLanguage: locale,
        author: { "@id": `${siteUrl}/#person` },
      },
    ],
  };
};

export default async function Home({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const dictionary = getDictionary(lang);

  return (
    <PageShell locale={lang} paths={inEveryLocale(localePath)} structuredData={getStructuredData(lang)}>
      <Hero copy={dictionary.hero} />
      <About copy={dictionary.about} />
      <Technologies copy={dictionary.technologies} />
      <Projects locale={lang} copy={dictionary.projects} />
      <Services locale={lang} copy={dictionary.services} />
      <Process locale={lang} copy={dictionary.process} />
      <Contact locale={lang} copy={dictionary.contact} />
    </PageShell>
  );
}
