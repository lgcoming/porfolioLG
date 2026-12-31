import type { Locale } from "@/lib/i18n";
import type { LocalizedProject, Project } from "@/types/content";

const catalog = [
  {
    slug: "lguia",
    title: "Lguia",
    captured: true,
    description: {
      es: "Agencia de diseño web, automatización e IA para pymes: webs a medida, chatbots y procesos con IA, con presupuesto cerrado.",
      en: "Web design, automation and AI agency for small businesses: custom websites, chatbots and AI-powered processes, with fixed-price quotes.",
    },
    href: "https://lguia.com/",
    image: "/projects/lguia-brand-logo.webp",
    imageAlt: { es: "Logotipo de Lguia", en: "Lguia logo" },
    stack: ["Next.js", "React", "TypeScript", "Motion", "Cloudflare"],
  },
  {
    slug: "pijamas-mujer",
    title: "Pijamas Mujer",
    captured: true,
    description: {
      es: "Tienda online de pijamas de mujer de invierno y verano (coralina, polar, franela, satén y camisones), con la tabla de medidas en cada ficha.",
      en: "Online store for women's winter and summer pyjamas (coral fleece, polar, flannel, satin and nightgowns), with a size chart on every product page.",
    },
    href: "https://pijamasmujer.com/",
    image: "/projects/pijamasmujer-logo.webp",
    imageAlt: { es: "Logotipo de Pijamas Mujer", en: "Pijamas Mujer logo" },
    stack: ["WordPress", "WooCommerce", "PHP", "Stripe", "Cloudflare"],
  },
  {
    slug: "precios-aerotermia",
    title: "Precios Aerotermia",
    own: true,
    captured: true,
    description: {
      es: "Portal sobre aerotermia con precios de instalación, ayudas (CAE e IRPF), comparativas de marcas, códigos de error y guías de consumo.",
      en: "Aerothermal heat pump portal with installation prices, grants (CAE and IRPF), brand comparisons, error codes and energy-use guides.",
    },
    href: "https://preciosaerotermia.es/",
    image: "/projects/preciosaerotermia-cover.webp",
    imageAlt: { es: "Logotipo de Precios Aerotermia", en: "Precios Aerotermia logo" },
    stack: ["Next.js", "React", "TypeScript", "MDX", "Cloudflare"],
  },
  {
    slug: "precios-luz",
    title: "Precios Luz",
    own: true,
    captured: true,
    description: {
      es: "Precio oficial de la luz (PVPC) hora a hora, con los datos de Red Eléctrica de hoy y de mañana para saber cuándo sale más barato consumir.",
      en: "Official hourly electricity prices (PVPC) in Spain, with Red Eléctrica data for today and tomorrow to know when it's cheapest to use power.",
    },
    href: "https://preciosluz.es/",
    image: "/projects/preciosluz-brand-logo.webp",
    imageAlt: { es: "Logotipo de Precios Luz", en: "Precios Luz logo" },
    stack: ["Next.js", "React", "TypeScript", "API ESIOS", "Cloudflare"],
  },
  {
    slug: "colchonfy",
    title: "Colchonfy",
    description: {
      es: "Ecommerce de colchones fabricados en España, con catálogo, test de descanso, contenidos de producto y proceso de compra online.",
      en: "Ecommerce for mattresses made in Spain, with a catalog, sleep test, product content and an online checkout process.",
    },
    image: "/projects/colchonfy-cover.webp",
    imageAlt: { es: "Logotipo de Colchonfy", en: "Colchonfy logo" },
    stack: ["WordPress", "WooCommerce", "Elementor", "PHP"],
  },
  {
    slug: "daycar-homes",
    title: "Daycar Homes",
    captured: true,
    description: {
      es: "Web corporativa para una empresa de reformas integrales en Zaragoza, con una presentación clara de servicios, proyectos y vías de contacto.",
      en: "Corporate website for a full-scale renovation company in Zaragoza, clearly presenting its services, projects and contact channels.",
    },
    href: "https://daycarhomes.com/",
    image: "/projects/daycar-cover.webp",
    imageAlt: { es: "Logotipo de Daycar Homes", en: "Daycar Homes logo" },
    stack: ["WordPress", "Elementor", "PHP"],
  },
  {
    slug: "vonlippe-design",
    title: "VonLippe Design",
    captured: true,
    description: {
      es: "Tienda online para una marca zaragozana de moda responsable, prendas exclusivas y colecciones de edición limitada.",
      en: "Online store for a Zaragoza-based responsible fashion brand, with exclusive garments and limited-edition collections.",
    },
    href: "https://www.vonlippe.com/",
    image: "/projects/vonlippe-cover.webp",
    imageAlt: { es: "Logotipo de VonLippe Design", en: "VonLippe Design logo" },
    stack: ["WordPress", "WooCommerce", "PHP"],
  },
  {
    slug: "clinica-dental-castillo",
    title: "Clínica Dental Castillo",
    captured: true,
    description: {
      es: "Sitio corporativo para una clínica dental de Zaragoza, centrado en sus tratamientos, tecnología y atención al paciente.",
      en: "Corporate website for a dental clinic in Zaragoza, focused on its treatments, technology and patient care.",
    },
    href: "https://clinica-dental-castillo.vercel.app/",
    image: "/projects/clinica-dental-castillo-cover.webp",
    imageAlt: { es: "Logotipo de Clínica Dental Castillo", en: "Clínica Dental Castillo logo" },
    stack: ["Next.js", "React", "TypeScript", "Framer Motion", "Vercel"],
  },
  {
    slug: "wikipeia",
    title: "WikipeIA",
    own: true,
    captured: true,
    description: {
      es: "Directorio de las herramientas IA más usadas ordenadas por categorías y filtros, construido con Next.js y animaciones avanzadas.",
      en: "Directory of the most used AI tools, sorted by categories and filters, built with Next.js and advanced animations.",
    },
    href: "https://wikipeia.es",
    image: "/projects/wikipeia-cover.webp",
    stack: ["Next.js", "React", "TypeScript", "Framer Motion", "Vercel"],
  },
  {
    slug: "metabyts",
    title: "Metabyts S.L.",
    captured: true,
    description: {
      es: "Web corporativa WordPress diseñada con Elementor para empresa tecnológica Metabyts. Interfaz elegante, totalmente responsiva y optimizada.",
      en: "Corporate WordPress website designed with Elementor for the tech company Metabyts. An elegant, fully responsive and optimized interface.",
    },
    href: "https://metabyts.com",
    image: "/projects/metabyts-cover.webp",
    stack: ["WordPress", "Elementor"],
  },
  {
    slug: "camisetas-mundial",
    title: "Camisetas Mundial",
    captured: true,
    description: {
      es: "Ecommerce de camisetas y chándales del Mundial 2026, desarrollado en WordPress con Elementor. Diseño visual atractivo, responsivo y optimizado.",
      en: "Ecommerce for 2026 World Cup jerseys and tracksuits, developed in WordPress with Elementor. Attractive, responsive and optimized visual design.",
    },
    href: "https://camisetasmundial.com",
    image: "/projects/camisetas-mundial-cover.webp",
    stack: ["WordPress", "WooCommerce", "Elementor"],
  },
  {
    slug: "calmell-group",
    title: "Calmell Group",
    captured: true,
    description: {
      es: "Sitio WordPress moderno creado con Elementor para la empresa Calmell Group. Interfaz elegante, totalmente responsiva y optimizada.",
      en: "Modern WordPress site built with Elementor for Calmell Group. An elegant, fully responsive and optimized interface.",
    },
    href: "https://calmell.com",
    image: "/projects/calmell-group-cover.webp",
    stack: ["WordPress", "Elementor", "PHP"],
  },
] as const satisfies readonly LocalizedProject[];

export type ProjectSlug = (typeof catalog)[number]["slug"];
type Technology = (typeof catalog)[number]["stack"][number];

export const projects: readonly (LocalizedProject & { slug: ProjectSlug })[] = catalog;

/** Resuelve los textos de un proyecto para un idioma. */
export const localizeProject = (project: LocalizedProject, locale: Locale): Project => ({
  ...project,
  description: project.description[locale],
  imageAlt: project.imageAlt?.[locale] ?? project.title,
});

/**
 * Filtros de la sección, cada uno con las tecnologías que agrupa. Entre los dos reparten todos
 * los proyectos: a medida, con React y Next.js, o sobre WordPress.
 */
export const projectFilters = [
  { label: "React + Next.js", technologies: ["React", "Next.js"] },
  { label: "WordPress", technologies: ["WordPress"] },
] as const satisfies readonly { label: string; technologies: readonly Technology[] }[];

/** Filtros en los que aparece un proyecto. */
export const filtersOf = ({ stack }: LocalizedProject): string[] => projectFilters
  .filter(({ technologies }) => technologies.some((technology) => stack.includes(technology)))
  .map(({ label }) => label);
