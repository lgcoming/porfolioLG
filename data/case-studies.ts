import type { ProjectSlug } from "@/data/projects";
import type { CaseStudy, Localized } from "@/types/content";

/**
 * Textos de las fichas. Lo que se cuenta y cada cifra salen de la web publicada de cada
 * proyecto, revisada en diciembre de 2026 (la fecha se muestra con `figuresNote`, en
 * data/dictionaries.ts). Un proyecto sin ficha aquí no compila.
 */
export const caseStudies: Record<ProjectSlug, Localized<CaseStudy>> = {
  lguia: {
    es: {
      kind: "Web de agencia",
      challenge:
        "Explicar diseño web, automatización e IA a empresas que no tienen por qué saber de tecnología, y que cada una vea qué necesita y cuánto cuesta antes de pedir presupuesto.",
      solution: [
        {
          title: "Diagnóstico digital",
          text: "Once preguntas, unos tres minutos y sin registro. Devuelve una nota de 0 a 100 por áreas, un plan recomendado y los siguientes pasos.",
        },
        {
          title: "Precios a la vista",
          text: "Seis planes con plazo orientativo: cinco con precio de partida, desde 590 € sin IVA, y uno a medida.",
        },
        {
          title: "Prototipo antes de decidir",
          text: "El cliente elige estilos, colores y secciones en un formulario y recibe el diseño de su portada, en escritorio y móvil, en unos cuatro días laborables.",
        },
        {
          title: "Un servicio, una página",
          text: "Diseño web, chatbots y agentes de IA, automatización, y SEO y GEO tienen página propia en español y en inglés.",
        },
      ],
      outcome: {
        text: "Lo que suele preguntarse en la primera llamada está publicado y en dos idiomas: servicios, precios, plazos y un proceso de cinco pasos.",
        figures: [
          { value: "11", label: "preguntas de diagnóstico" },
          { value: "6", label: "planes" },
          { value: "4", label: "servicios" },
          { value: "2", label: "idiomas" },
        ],
      },
    },
    en: {
      kind: "Agency website",
      challenge:
        "Explain web design, automation and AI to companies that have no reason to know about technology, and let each one see what it needs and what it costs before asking for a quote.",
      solution: [
        {
          title: "Digital check-up",
          text: "Eleven questions, about three minutes, no sign-up. It returns a 0 to 100 score per area, a recommended plan and the next steps.",
        },
        {
          title: "Prices in plain sight",
          text: "Six plans with an estimated timeline: five with a starting price, from €590 plus VAT, and one made to measure.",
        },
        {
          title: "A prototype before deciding",
          text: "Clients choose styles, colours and sections in a form and get the design of their home page, on desktop and mobile, in about four working days.",
        },
        {
          title: "One service, one page",
          text: "Web design, chatbots and AI agents, automation, and SEO and GEO each have their own page in Spanish and English.",
        },
      ],
      outcome: {
        text: "What people usually ask on the first call is published in two languages: services, prices, timelines and a five-step process.",
        figures: [
          { value: "11", label: "check-up questions" },
          { value: "6", label: "plans" },
          { value: "4", label: "services" },
          { value: "2", label: "languages" },
        ],
      },
    },
  },

  "pijamas-mujer": {
    es: {
      kind: "Tienda online",
      challenge:
        "Que encontrar un pijama bonito y cómodo sea fácil: sin buscarlo entre miles de prendas y sabiendo, antes de pagar, si la talla va a quedar bien.",
      solution: [
        {
          title: "Medidas reales",
          text: "Cada pijama lleva su composición y su tabla de medidas en centímetros. El que no las tiene no entra en la tienda.",
        },
        {
          title: "Un escaparate que se toca",
          text: "En la portada los pijamas cuelgan de una barra y se giran para verlos por delante y por detrás antes de abrir la ficha.",
        },
        {
          title: "Compra sin rodeos",
          text: "Pago con tarjeta, Apple Pay, Google Pay o Link a través de Stripe, envío gratis desde 40 € y 14 días para devolver.",
        },
        {
          title: "Código propio sobre WooCommerce",
          text: "Tema y plugin hechos para la tienda, con datos estructurados de producto, envío y devoluciones para los buscadores.",
        },
      ],
      outcome: {
        text: "Un catálogo corto, elegido pieza a pieza y separado por temporada, donde solo opinan los pedidos verificados.",
        figures: [
          { value: "30", label: "pijamas en catálogo" },
          { value: "5XL", label: "talla máxima" },
          { value: "4", label: "formas de pago" },
          { value: "14", label: "días para devolver" },
        ],
      },
    },
    en: {
      kind: "Online store",
      challenge:
        "Make it easy to find pretty, comfortable pyjamas: without digging through thousands of items and knowing, before paying, whether the size will fit.",
      solution: [
        {
          title: "Real measurements",
          text: "Every pair of pyjamas lists its composition and a size table in centimetres. If they are missing, it doesn't enter the store.",
        },
        {
          title: "A shop window you can touch",
          text: "On the home page the pyjamas hang from a rail and turn around, so you can see the front and the back before opening the product.",
        },
        {
          title: "Straightforward checkout",
          text: "Card, Apple Pay, Google Pay or Link through Stripe, free shipping from €40 and 14 days to return.",
        },
        {
          title: "Custom code on WooCommerce",
          text: "A theme and a plugin made for the store, with structured data for products, shipping and returns that search engines can read.",
        },
      ],
      outcome: {
        text: "A short catalogue, picked piece by piece and split by season, where only verified orders can leave a review.",
        figures: [
          { value: "30", label: "pyjamas in the catalogue" },
          { value: "5XL", label: "largest size" },
          { value: "4", label: "ways to pay" },
          { value: "14", label: "days to return" },
        ],
      },
    },
  },

  "precios-aerotermia": {
    es: {
      kind: "Portal de información",
      challenge:
        "Cambiar la caldera por aerotermia es una decisión cara y llena de dudas. Cualquier propietario debería poder informarse bien, con cifras y fuentes, antes de decidir.",
      solution: [
        {
          title: "Un único registro de datos",
          text: "Cada cifra guarda su fuente, su fecha de revisión y su estado. Páginas y calculadoras leen del mismo sitio: se corrige una vez y cambia en toda la web.",
        },
        {
          title: "Ayudas con enlace oficial",
          text: "Cada importe lleva a su origen: BOE, MITECO, IDAE o Agencia Tributaria.",
        },
        {
          title: "Buscador de averías",
          text: "Los códigos de error de seis marcas según el manual del fabricante, con filtros por tipo de fallo y por si puedes resolverlo tú.",
        },
        {
          title: "Cuatro calculadoras",
          text: "Potencia necesaria, ayudas CAE e IRPF, coste mensual y comparación con gas o gasóleo.",
        },
      ],
      outcome: {
        text: "Lo que no se puede comprobar no se publica. Las ayudas se revisan como mínimo cada seis meses y el resto de datos, cada doce.",
        figures: [
          { value: "282", label: "códigos de error" },
          { value: "54", label: "guías" },
          { value: "6", label: "marcas" },
          { value: "4", label: "calculadoras" },
        ],
      },
    },
    en: {
      kind: "Information portal",
      challenge:
        "Swapping a boiler for a heat pump is an expensive decision full of doubts. Any homeowner should be able to get the facts, with figures and sources, before deciding.",
      solution: [
        {
          title: "A single data registry",
          text: "Every figure keeps its source, review date and status. Pages and calculators read from the same place: fix it once and it changes across the whole site.",
        },
        {
          title: "Grants with an official link",
          text: "Every amount points to its origin: Spain's official gazette, the energy ministry, IDAE or the tax agency.",
        },
        {
          title: "Fault finder",
          text: "Error codes from six brands according to the manufacturer's manual, filtered by type of fault and by whether you can fix it yourself.",
        },
        {
          title: "Four calculators",
          text: "Required power, grants and tax deductions, monthly cost, and a comparison with gas or oil.",
        },
      ],
      outcome: {
        text: "What can't be checked isn't published. Grants are reviewed at least every six months and the rest of the data every twelve.",
        figures: [
          { value: "282", label: "error codes" },
          { value: "54", label: "guides" },
          { value: "6", label: "brands" },
          { value: "4", label: "calculators" },
        ],
      },
    },
  },

  "precios-luz": {
    es: {
      kind: "Servicio de datos",
      challenge:
        "El precio de la luz cambia cada hora. Había que publicarlo todos los días sin depender de nadie y que se viera de un vistazo cuándo sale más barato consumir.",
      solution: [
        {
          title: "Automático, también en festivos",
          text: "Cada tarde, desde las 20:10, comprueba cada pocos minutos si Red Eléctrica ya ha publicado el precio de mañana.",
        },
        {
          title: "Doble comprobación",
          text: "El precio mayorista se contrasta con el fichero de OMIE. Si no coinciden, no se publica.",
        },
        {
          title: "Sin estimaciones",
          text: "Cuando falta un dato, la web dice «Aún no disponible». Los días de 23 y 25 horas y la hora canaria también están resueltos.",
        },
        {
          title: "De la tabla a la respuesta",
          text: "Cada hora se marca como barata, media o cara. Eliges qué vas a encender, de la lavadora al coche, y la portada te dice a qué hora empezar.",
        },
      ],
      outcome: {
        text: "En marcha desde el 30 de octubre de 2026 para la Península, Baleares, Canarias, Ceuta y Melilla. Otras webs pueden mostrar el precio con un widget gratuito y sin cookies.",
        figures: [
          { value: "+2.000", label: "días de histórico" },
          { value: "36", label: "guías" },
          { value: "5", label: "territorios" },
          { value: "3", label: "calculadoras" },
        ],
      },
    },
    en: {
      kind: "Data service",
      challenge:
        "Electricity prices change every hour. They had to be published every day without relying on anyone, showing at a glance when power is cheapest.",
      solution: [
        {
          title: "Automatic, holidays included",
          text: "Every evening from 20:10 it checks every few minutes whether Red Eléctrica has published tomorrow's prices.",
        },
        {
          title: "Double-checked",
          text: "The wholesale price is compared with the file from OMIE, the market operator. If they don't match, it isn't published.",
        },
        {
          title: "No estimates",
          text: "When a figure is missing, the site says “Not available yet”. Days with 23 or 25 hours and Canary Islands time are covered too.",
        },
        {
          title: "From table to answer",
          text: "Each hour is marked as cheap, average or expensive. Pick what you are about to switch on, from the washing machine to the car, and the home page tells you when to start.",
        },
      ],
      outcome: {
        text: "Running since 30 October 2026 for mainland Spain, the Balearic and Canary Islands, Ceuta and Melilla. Other sites can show the price with a free, cookie-less widget.",
        figures: [
          { value: "2,000+", label: "days of history" },
          { value: "36", label: "guides" },
          { value: "5", label: "territories" },
          { value: "3", label: "calculators" },
        ],
      },
    },
  },

  colchonfy: {
    es: {
      kind: "Tienda online",
      challenge:
        "Vender por internet colchones fabricados en España, un producto que casi todo el mundo quiere probar antes de comprar.",
      solution: [
        { title: "Catálogo", text: "La gama de colchones, ordenada en una tienda WooCommerce." },
        { title: "Test de descanso", text: "Una serie de preguntas para orientar la elección." },
        { title: "Contenidos de producto", text: "Información de cada modelo para decidir sin tenerlo delante." },
        { title: "Compra online", text: "El pedido se completa en la propia web." },
      ],
    },
    en: {
      kind: "Online store",
      challenge:
        "Sell mattresses made in Spain over the internet, a product almost everyone wants to try before buying.",
      solution: [
        { title: "Catalogue", text: "The mattress range, organised in a WooCommerce store." },
        { title: "Sleep test", text: "A set of questions to guide the choice." },
        { title: "Product content", text: "Details on each model, to decide without having it in front of you." },
        { title: "Online checkout", text: "The order is completed on the website itself." },
      ],
    },
  },

  "daycar-homes": {
    es: {
      kind: "Web corporativa",
      challenge:
        "Dar a una empresa de reformas de Zaragoza, con más de veinte años de oficio y la marca recién renovada, una web que explique lo que hace y lleve a pedir presupuesto.",
      solution: [
        {
          title: "Cuatro servicios, cuatro páginas",
          text: "Reformas, mobiliario e interiorismo, rehabilitación y mantenimiento, y servicios inmobiliarios.",
        },
        {
          title: "Una obra contada por estancias",
          text: "La página de proyectos recorre una reforma real en Camino de las Torres: cocina, baño, salón y dormitorio, con sus materiales.",
        },
        {
          title: "Contacto en cada paso",
          text: "WhatsApp y formulario en la portada, los servicios, los proyectos y la página de contacto.",
        },
      ],
      outcome: {
        text: "Nueve páginas que cuentan quién es Daycar, qué hace y cómo pedir un presupuesto gratis.",
        figures: [
          { value: "+20", label: "años de experiencia" },
          { value: "9", label: "páginas" },
          { value: "4", label: "servicios" },
        ],
      },
    },
    en: {
      kind: "Corporate website",
      challenge:
        "Give a renovation company from Zaragoza, with over twenty years in the trade and a newly refreshed brand, a website that explains what it does and leads to a quote request.",
      solution: [
        {
          title: "Four services, four pages",
          text: "Renovations, furniture and interior design, refurbishment and maintenance, and real estate services.",
        },
        {
          title: "A project told room by room",
          text: "The projects page walks through a real renovation in Camino de las Torres: kitchen, bathroom, living room and bedroom, with their materials.",
        },
        {
          title: "Contact at every step",
          text: "WhatsApp and a form on the home, services, projects and contact pages.",
        },
      ],
      outcome: {
        text: "Nine pages that explain who Daycar is, what it does and how to ask for a free quote.",
        figures: [
          { value: "20+", label: "years of experience" },
          { value: "9", label: "pages" },
          { value: "4", label: "services" },
        ],
      },
    },
  },

  "vonlippe-design": {
    es: {
      kind: "Tienda online",
      challenge:
        "Vender por internet moda hecha a mano y en edición limitada sin que parezca una tienda más: aquí la marca pesa tanto como el producto.",
      solution: [
        {
          title: "Las pasarelas",
          text: "Un espacio para las colecciones presentadas en Milán, París y Aragón: Entelequia, Glow y Magnolia.",
        },
        {
          title: "La tienda",
          text: "Sudaderas, gorras, cuellos y bolsos en WooCommerce, con carrito y lista de deseos.",
        },
        {
          title: "La marca",
          text: "Nacida en 2018, hecha a mano y unisex. Su historia y su forma de trabajar tienen página propia.",
        },
      ],
      outcome: {
        text: "Tienda, pasarelas y marca conviven en la misma web.",
        figures: [
          { value: "176", label: "productos" },
          { value: "3", label: "colecciones de pasarela" },
          { value: "2018", label: "año de la marca" },
        ],
      },
    },
    en: {
      kind: "Online store",
      challenge:
        "Sell handmade, limited-edition fashion online without looking like just another store: here the brand matters as much as the product.",
      solution: [
        {
          title: "The catwalks",
          text: "A place for the collections shown in Milan, Paris and Aragon: Entelequia, Glow and Magnolia.",
        },
        {
          title: "The store",
          text: "Sweatshirts, caps, neck warmers and bags on WooCommerce, with a cart and a wishlist.",
        },
        {
          title: "The brand",
          text: "Born in 2018, handmade and unisex. Its story and its way of working have their own page.",
        },
      ],
      outcome: {
        text: "Store, catwalks and brand live together on the same website.",
        figures: [
          { value: "176", label: "products" },
          { value: "3", label: "catwalk collections" },
          { value: "2018", label: "brand founded" },
        ],
      },
    },
  },

  "clinica-dental-castillo": {
    es: {
      kind: "Web corporativa",
      challenge: "Explicar la odontología avanzada con calma y cercanía, y que pedir cita esté siempre a un clic.",
      solution: [
        {
          title: "Un tratamiento, una página",
          text: "Implantología, blanqueamiento, ortodoncia, periodoncia, prótesis, endodoncia y ATM, explicados por separado.",
        },
        {
          title: "La cita, siempre a mano",
          text: "El botón «Pedir cita» se queda en la cabecera durante toda la visita.",
        },
        {
          title: "La clínica por dentro",
          text: "Una galería de ocho espacios enseña la recepción y los gabinetes antes de la primera visita.",
        },
      ],
      outcome: {
        text: "La trayectoria de la clínica, sus tratamientos y sus instalaciones, reunidos en una sola web.",
        figures: [
          { value: "+30", label: "años de experiencia clínica" },
          { value: "7", label: "tratamientos" },
          { value: "8", label: "espacios en la galería" },
        ],
      },
    },
    en: {
      kind: "Corporate website",
      challenge: "Explain advanced dentistry in a calm, friendly way, with booking an appointment always one click away.",
      solution: [
        {
          title: "One treatment, one page",
          text: "Implants, whitening, orthodontics, periodontics, prosthetics, endodontics and TMJ, each explained on its own.",
        },
        {
          title: "Appointments always at hand",
          text: "The booking button stays in the header throughout the whole visit.",
        },
        {
          title: "Inside the clinic",
          text: "A gallery of eight spaces shows the reception and the treatment rooms before the first visit.",
        },
      ],
      outcome: {
        text: "The clinic's background, treatments and facilities, brought together on a single website.",
        figures: [
          { value: "30+", label: "years of clinical experience" },
          { value: "7", label: "treatments" },
          { value: "8", label: "spaces in the gallery" },
        ],
      },
    },
  },

  wikipeia: {
    es: {
      kind: "Directorio",
      challenge:
        "Hacer accesible la inteligencia artificial a quien habla español: reunir cientos de herramientas y que cada persona encuentre justo la que necesita.",
      solution: [
        {
          title: "Buscar sin esperar",
          text: "La tecla «/» lleva al buscador y la lista se filtra mientras escribes, sin recargar la página.",
        },
        {
          title: "Una página por herramienta",
          text: "Qué es, cuánto cuesta, si tiene prueba gratis, qué alternativas hay y preguntas frecuentes.",
        },
        {
          title: "Categorías que acotan",
          text: "Seis categorías y más de cuarenta subcategorías, con filtros para ver solo las gratuitas, las nuevas o las destacadas.",
        },
        {
          title: "Favoritos sin cuenta",
          text: "Las herramientas guardadas se quedan en el navegador.",
        },
      ],
      outcome: {
        text: "Más de doscientas herramientas descritas en español, de las que 85 son gratuitas.",
        figures: [
          { value: "208", label: "herramientas" },
          { value: "85", label: "gratuitas" },
          { value: "6", label: "categorías" },
          { value: "+40", label: "subcategorías" },
        ],
      },
    },
    en: {
      kind: "Directory",
      challenge:
        "Make artificial intelligence accessible to Spanish speakers: gather hundreds of tools and let each person find exactly the one they need.",
      solution: [
        {
          title: "Search without waiting",
          text: "The “/” key jumps to the search box and the list filters as you type, with no page reload.",
        },
        {
          title: "One page per tool",
          text: "What it is, what it costs, whether there is a free trial, alternatives and frequently asked questions.",
        },
        {
          title: "Categories that narrow it down",
          text: "Six categories and over forty subcategories, with filters to see only the free, new or featured ones.",
        },
        {
          title: "Favourites without an account",
          text: "Saved tools stay in the browser.",
        },
      ],
      outcome: {
        text: "Over two hundred tools described in Spanish, 85 of them free.",
        figures: [
          { value: "208", label: "tools" },
          { value: "85", label: "free" },
          { value: "6", label: "categories" },
          { value: "40+", label: "subcategories" },
        ],
      },
    },
  },

  metabyts: {
    es: {
      kind: "Web corporativa",
      challenge:
        "Ordenar un catálogo de tarjetas con muchas variantes, del PVC a la madera, y convertir cada consulta en una petición de presupuesto completa.",
      solution: [
        {
          title: "Por producto y por uso",
          text: "Once tipos de producto y ocho aplicaciones: tarjetas de fidelidad, carnets, llaves de hotel…",
        },
        {
          title: "Presupuesto detallado",
          text: "El formulario recoge cantidad, material, tipo, acabado, impresión y extras desde el primer contacto.",
        },
        {
          title: "Plantillas para diseñar",
          text: "Archivos e instrucciones para preparar el diseño en Illustrator, Photoshop o Corel Draw.",
        },
        {
          title: "Cuatro idiomas",
          text: "Español, catalán, inglés y francés.",
        },
      ],
      outcome: {
        text: "El cliente compara soportes, descarga la plantilla y pide precio sin salir de la web.",
        figures: [
          { value: "11", label: "tipos de producto" },
          { value: "8", label: "aplicaciones" },
          { value: "4", label: "idiomas" },
        ],
      },
    },
    en: {
      kind: "Corporate website",
      challenge:
        "Bring order to a catalogue of cards with many variants, from PVC to wood, and turn every enquiry into a complete quote request.",
      solution: [
        {
          title: "By product and by use",
          text: "Eleven product types and eight applications: loyalty cards, ID cards, hotel keys…",
        },
        {
          title: "Detailed quotes",
          text: "The form collects quantity, material, type, finish, printing and extras from the first contact.",
        },
        {
          title: "Templates to design with",
          text: "Files and instructions to prepare the artwork in Illustrator, Photoshop or Corel Draw.",
        },
        {
          title: "Four languages",
          text: "Spanish, Catalan, English and French.",
        },
      ],
      outcome: {
        text: "Clients compare materials, download the template and ask for a price without leaving the site.",
        figures: [
          { value: "11", label: "product types" },
          { value: "8", label: "applications" },
          { value: "4", label: "languages" },
        ],
      },
    },
  },

  "camisetas-mundial": {
    es: {
      kind: "Tienda online",
      challenge:
        "Una tienda de camisetas con un diseño atractivo que funcionara igual de bien en el móvil que en el ordenador.",
      solution: [
        {
          title: "Un catálogo fácil de recorrer",
          text: "Las camisetas se filtran por primera o segunda equipación, y los chándales tienen su propia página.",
        },
        {
          title: "Cada camiseta, a medida",
          text: "Tallas de niño y de adulto con su guía, y nombre y dorsal opcionales desde la propia ficha.",
        },
        {
          title: "Pago y envío claros",
          text: "Tarjeta, Apple Pay, Google Pay o Klarna, con envío gratis en todos los pedidos.",
        },
        {
          title: "Diseño con Elementor",
          text: "Páginas visuales sobre WordPress y WooCommerce, adaptadas a cada tamaño de pantalla.",
        },
      ],
      outcome: {
        text: "Las selecciones del Mundial en una sola tienda, con el catálogo ordenado y la compra completa en la propia web.",
        figures: [
          { value: "80", label: "camisetas" },
          { value: "18", label: "chándales" },
          { value: "4", label: "formas de pago" },
        ],
      },
    },
    en: {
      kind: "Online store",
      challenge: "A jersey store with an attractive design that worked just as well on mobile as on a computer.",
      solution: [
        {
          title: "A catalogue that is easy to browse",
          text: "Jerseys are filtered by home or away kit, and tracksuits have their own page.",
        },
        {
          title: "Every jersey, made yours",
          text: "Children's and adult sizes with a size guide, plus an optional name and number from the product page.",
        },
        {
          title: "Clear payment and shipping",
          text: "Card, Apple Pay, Google Pay or Klarna, with free shipping on every order.",
        },
        {
          title: "Designed with Elementor",
          text: "Visual pages on WordPress and WooCommerce, adapted to every screen size.",
        },
      ],
      outcome: {
        text: "National teams gathered in a single store, with a tidy catalogue and the whole purchase completed on the site.",
        figures: [
          { value: "80", label: "jerseys" },
          { value: "18", label: "tracksuits" },
          { value: "4", label: "ways to pay" },
        ],
      },
    },
  },

  "calmell-group": {
    es: {
      kind: "Web corporativa",
      challenge:
        "Reunir en una sola web las divisiones, los sectores y más de un siglo de historia de un grupo dedicado al ticketing y al control de accesos.",
      solution: [
        {
          title: "Cinco divisiones",
          text: "Tarjetas y RFID, soluciones magnéticas, AFFIX, billetaje móvil y otras soluciones, a la vista desde la portada.",
        },
        {
          title: "Seis sectores",
          text: "Transporte público, autopistas, parkings, control de acceso, fidelización y ciudades inteligentes.",
        },
        {
          title: "Un siglo de historia",
          text: "Una cronología que va del local de Barcelona de los años veinte a los billetes inteligentes.",
        },
        {
          title: "Cuatro idiomas",
          text: "Español, catalán, inglés y francés.",
        },
      ],
      outcome: {
        text: "Productos, sectores, innovación, medio ambiente y noticias bajo una misma identidad.",
        figures: [
          { value: "5", label: "divisiones" },
          { value: "6", label: "sectores" },
          { value: "4", label: "idiomas" },
          { value: "1920", label: "año de origen" },
        ],
      },
    },
    en: {
      kind: "Corporate website",
      challenge:
        "Bring together on a single website the divisions, sectors and over a century of history of a group devoted to ticketing and access control.",
      solution: [
        {
          title: "Five divisions",
          text: "Cards and RFID, magnetic solutions, AFFIX, mobile ticketing and other solutions, visible from the home page.",
        },
        {
          title: "Six sectors",
          text: "Public transport, motorways, car parks, access control, loyalty and smart cities.",
        },
        {
          title: "A century of history",
          text: "A timeline that runs from the Barcelona workshop of the 1920s to smart tickets.",
        },
        {
          title: "Four languages",
          text: "Spanish, Catalan, English and French.",
        },
      ],
      outcome: {
        text: "Products, sectors, innovation, environment and news under a single identity.",
        figures: [
          { value: "5", label: "divisions" },
          { value: "6", label: "sectors" },
          { value: "4", label: "languages" },
          { value: "1920", label: "founded" },
        ],
      },
    },
  },
};
