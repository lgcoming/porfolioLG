import type { ProcessStep } from "@/types/content";

/** Pasos de un proyecto. Solo dicen lo que ya prometen el contacto y los servicios. */
export const processSteps = [
  {
    title: { es: "Me cuentas tu idea", en: "You tell me your idea" },
    description: {
      es: "Escríbeme por el formulario, por email o por WhatsApp y háblame de tu proyecto, idea o reto. Te respondo en menos de 48 horas.",
      en: "Write to me through the form, by email or on WhatsApp and tell me about your project, idea or challenge. I'll reply in less than 48 hours.",
    },
  },
  {
    title: { es: "Te propongo la mejor opción", en: "I propose the best option" },
    description: {
      es: "Una web a medida, mejorar la que ya tienes o automatizar un proceso con IA: lo que mejor encaje con lo que necesitas.",
      en: "A custom website, improving the one you already have or automating a process with AI: whatever best fits what you need.",
    },
  },
  {
    title: { es: "Lo desarrollo", en: "I build it" },
    description: {
      es: "Código moderno, rápido y escalable, conectado con tus herramientas externas cuando haga falta: CRM, pagos o newsletter.",
      en: "Modern, fast and scalable code, connected to your external tools when needed: CRM, payments or newsletter.",
    },
  },
  {
    title: { es: "Sigo a tu lado", en: "I stay by your side" },
    description: {
      es: "Si lo necesitas, me encargo del mantenimiento: actualizaciones regulares, monitorización continua y soporte técnico.",
      en: "If you need it, I take care of maintenance: regular updates, continuous monitoring and technical support.",
    },
  },
] as const satisfies readonly ProcessStep[];
