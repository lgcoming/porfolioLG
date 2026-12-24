import { notFound } from "next/navigation";
import { PageShell } from "@/components/layout/PageShell";
import { About } from "@/components/sections/About";
import { Contact } from "@/components/sections/Contact";
import { Hero } from "@/components/sections/Hero";
import { Projects } from "@/components/sections/Projects";
import { Services } from "@/components/sections/Services";
import { Technologies } from "@/components/sections/Technologies";
import { contactDetails } from "@/data/contact";
import { getDictionary } from "@/data/dictionaries";
import { hasLocale, inEveryLocale, localePath, type Locale } from "@/lib/i18n";

const knowsAbout: Record<Locale, string[]> = {
  es: ["Desarrollo web", "Inteligencia artificial", "Automatización"],
  en: ["Web development", "Artificial intelligence", "Automation"],
};

const getStructuredData = (locale: Locale) => {
  const url = `https://lgcomin.com${localePath(locale)}`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person",
        "@id": "https://lgcomin.com/#person",
        name: "Luis Gomez",
        url,
        image: "https://lgcomin.com/og-logo-lg.png",
        jobTitle: "Full Stack Developer",
        sameAs: [contactDetails.linkedinUrl, contactDetails.githubUrl],
        knowsAbout: knowsAbout[locale],
      },
      {
        "@type": "WebSite",
        "@id": "https://lgcomin.com/#website",
        url,
        name: "LGCOMIN",
        inLanguage: locale,
        author: { "@id": "https://lgcomin.com/#person" },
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
      <Contact locale={lang} copy={dictionary.contact} />
    </PageShell>
  );
}
