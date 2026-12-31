# Porfolio LGCOMIN

Porfolio personal de Luis Gómez. Está construido con Next.js y se centra en desarrollo web, inteligencia artificial y automatización: una portada y una ficha por proyecto, en español y en inglés. Mantiene la identidad visual de LGCOMIN: negro AMOLED, tipografía técnica y acentos verde neón/cian.

## Tecnologías

- Next.js 16 con App Router y TypeScript estricto.
- React 19 y Motion para las interacciones y las transiciones ligadas al scroll.
- Canvas 2D nativo para el fondo ambiental del hero.
- Resend y Zod para el formulario de contacto.
- Workers AI de Cloudflare, en su plan gratuito, para el asistente, que es opcional.
- Playwright, ESLint y TypeScript para las comprobaciones automatizadas.

## Puesta en marcha

Requiere Node.js 20.9 o superior y pnpm 11.

~~~bash
pnpm install
Copy-Item .env.example .env.local
pnpm dev
~~~

La web queda disponible en http://localhost:3000.

## Variables de entorno

Define estas variables en .env.local y en el proveedor de despliegue:

| Variable | Uso |
| --- | --- |
| RESEND_API_KEY | Clave privada para enviar los mensajes. |
| CONTACT_TO_EMAIL | Dirección que recibe los mensajes. Si falta, se usa el correo definido en data/contact.ts. |
| CONTACT_FROM_EMAIL | Remitente verificado en Resend. Durante pruebas se puede usar onboarding@resend.dev. |
| CLOUDFLARE_ACCOUNT_ID | Opcional. Con la clave siguiente, enciende el asistente de IA. |
| CLOUDFLARE_API_TOKEN | Opcional. Clave privada de Workers AI. Sin ella el asistente no aparece en la web. |

No incluyas secretos en el repositorio. Consulta [.env.example](./.env.example) para los valores de muestra.

## Scripts

~~~bash
pnpm dev        # Desarrollo con Turbopack
pnpm lint       # Reglas de ESLint
pnpm typecheck  # Tipado estricto
pnpm test       # Pruebas end-to-end de Playwright
pnpm build      # Build de producción
~~~

Antes de desplegar, ejecuta:

~~~bash
pnpm typecheck
pnpm lint
pnpm test
pnpm build
~~~

## Estructura

~~~text
app/              Rutas, metadatos, estilos globales y las API de contacto y del asistente
components/
  sections/       Secciones de la portada
  case/           Bloques de la ficha de un proyecto
  assistant/      Botón y chat del asistente de IA
  motion/         Escenas de scroll, typing, cintas, red de partículas (field/) y puntero (pointer/)
  ui/             Formulario, acciones y navegación auxiliar
data/             Fuente única de proyectos, fichas, servicios, proceso, tecnologías y contacto
lib/              Idiomas, validación, asistente (assistant/), cliente de Resend y motor de movimiento (motion/)
public/projects/  Logotipo y capturas reales de cada proyecto
tests/e2e/        Cobertura de navegación, fichas, motion, formulario, asistente y responsive
docs/             Investigación y dirección visual del porfolio
~~~

El contenido editable vive en data/. Añade proyectos, servicios o enlaces allí; las secciones los renderizan automáticamente.

## Fichas de proyecto

Cada proyecto tiene su página, con el reto, la solución, el resultado y su web en escritorio y en móvil: `/proyectos/<slug>` en español y `/en/projects/<slug>` en inglés. proxy.ts lleva la dirección en español a la ruta interna que comparten los dos idiomas, y el sitemap las incluye todas.

Para añadir un proyecto:

1. Dalo de alta en data/projects.ts. Su `slug` identifica la tarjeta, la ficha y las capturas.
2. Escribe su ficha en data/case-studies.ts, en los dos idiomas; sin ella no compila. Solo entran hechos y cifras que se puedan comprobar: si no los hay, la ficha va sin `outcome`. Al revisar las cifras, actualiza la fecha de `figuresNote` (data/dictionaries.ts).
3. Guarda en public/projects/ las capturas de su web y márcalo con `captured`. Sin ellas, la ficha abre con la imagen de la tarjeta.

| Captura | Tamaño |
| --- | --- |
| `<slug>-desktop.webp` | 2160 × 3600 px, la web a 1440 px de ancho |
| `<slug>-mobile.webp` | 780 × 5200 px, la web a 390 px de ancho |
| `<slug>-og.jpg` | 1200 × 630 px, para cuando se comparte el enlace |

## Animaciones

Las animaciones se ejecutan desde la primera carga en escritorio y móvil, sin botones de activación ni preferencias guardadas en el navegador. El canvas y las animaciones continuas se pausan cuando no están a la vista.

- **Entrada.** Se ve una vez por visita (lib/motion/intro.ts): no se repite al cambiar de idioma ni al recargar a mitad de página.
- **Scroll.** Un único bucle (lib/motion/scroll-stage.ts) suaviza el scroll y publica el progreso de cada escena en una variable CSS. Para animar una pieza, envuélvela en `<ScrollScene>` y escribe su transformación en app/motion.css a partir de `--p` (0 oculta, 1 en su sitio), siempre bajo `[data-scene]`: esa marca desaparece al terminar, así que una pieza asentada no tiene coste y sin JavaScript el contenido se ve entero. Con `pieces`, la escena reparte su progreso entre elementos de su interior, a la vez o escalonados. Los detalles que piden fijarse (rótulos que se descifran, tarjeta encendida en táctil) esperan con `whenCalm` a que el scroll baje de velocidad.
- **Fondo del hero.** La red se dibuja en un lienzo (components/motion/field/). La rejilla y el oscurecido de los bordes no cambian, así que PaintedLayer los pinta una sola vez: sus colores están en field/backdrop.ts y, para cuando no hay JavaScript, también en `.hero-grid` y `.hero-vignette`.
- **Filtro de proyectos.** components/ui/ProjectBrowser.tsx oculta las tarjetas que no tocan y lib/motion/reflow.ts mueve las demás a su nuevo hueco. Los filtros salen de `projectFilters` (data/projects.ts): un proyecto nuevo aparece en los que comparten alguna tecnología de su `stack`.
- **De la tarjeta a la ficha.** La imagen de la tarjeta viaja hasta la ventana de la ficha y vuelve a su sitio (components/motion/SharedMedia.tsx, con `ViewTransition` de React). ProjectLink adelanta la captura cuando el puntero o el foco se detienen encima y, si la ficha tarda en llegar, ProjectScan lo avisa en la propia tarjeta. Al cambiar de idioma no viaja nada: la página se queda donde se estaba leyendo.
- **Puntero.** components/motion/pointer/ contiene la retícula, la lente y la luz de tarjetas y servicios (solo con ratón) y el foco táctil del móvil.

Con `prefers-reduced-motion` el contenido aparece directamente en su sitio, sin entrada, escenas, imágenes que viajan ni efectos de puntero. Se mantienen a propósito el nombre escrito letra a letra, las cintas movidas por el scroll y la deriva lenta de la red.

## Formulario de contacto

POST /api/contact valida el contenido con Zod, limita los intentos, rechaza bots mediante honeypot y tiempo mínimo de interacción, escapa el HTML del email y usa una clave de idempotencia para evitar duplicados. La API se ejecuta en Node.js para poder usar Resend.

## Asistente de IA

Un chat que responde sobre los servicios, los proyectos y la forma de trabajar de Luis. Usa un modelo abierto (Gemma 4) en el plan gratuito de Cloudflare y está apagado mientras falten sus datos. Para encenderlo:

1. En el panel de Cloudflare, entra en Workers AI, elige «Use REST API» y crea la clave. En esa misma pantalla está el identificador de la cuenta.
2. Añádelos en Vercel como CLOUDFLARE_API_TOKEN y CLOUDFLARE_ACCOUNT_ID y vuelve a desplegar: las páginas se generan al compilar y es entonces cuando aparece el botón.

- **Lo que sabe.** lib/assistant/instructions.ts monta sus instrucciones con el contenido de data/, así que no hay que mantenerlas aparte. Lo que no esté ahí (precios, plazos, disponibilidad) no lo inventa: propone escribir a Luis.
- **Límites.** POST /api/assistant solo atiende a la propia web, 12 preguntas cada 10 minutos por persona, 500 caracteres por pregunta y un tope de longitud por respuesta. El límite por persona se guarda en la memoria de cada instancia del servidor.
- **Coste.** El plan gratuito incluye 10.000 neuronas al día, unas 300 respuestas. Al agotarlas, Cloudflare rechaza las peticiones hasta el día siguiente y el chat invita a escribir a Luis. Solo se cobraría si la cuenta pasara al plan Workers Paid.
- **Privacidad.** La web no guarda las conversaciones: viven en la pestaña hasta que se recarga. Los mensajes se envían a Cloudflare para generar la respuesta; Workers AI no los conserva ni entrena con ellos.
- **Pruebas.** Usan tests/e2e/fake-workers-ai.mjs, que imita la API sin cuenta ni cupo.

## Despliegue

El proyecto está preparado para Vercel:

1. Importa el repositorio en Vercel.
2. Añade las variables de entorno de producción.
3. Verifica el dominio remitente en Resend antes de usar CONTACT_FROM_EMAIL.
4. Publica el despliegue.

El build genera de forma estática la portada y las fichas, y deja /api/contact y /api/assistant como funciones dinámicas.
