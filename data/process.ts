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
      es: "Código limpio y escalable con la tecnología que mejor encaje: React, Next.js, TypeScript o WordPress. Con la seguridad, la velocidad y las buenas prácticas cuidadas desde la primera línea.",
      en: "Clean, scalable code with the technology that fits best: React, Next.js, TypeScript or WordPress. With security, speed and good practices looked after from the very first line.",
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
