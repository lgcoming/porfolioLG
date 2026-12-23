# Portfolio LGCOMIN

Portfolio personal de Luis Gómez. Es una aplicación de una sola página construida con Next.js, centrada en desarrollo web, inteligencia artificial y automatización. Mantiene la identidad visual de LGCOMIN: negro AMOLED, tipografía técnica y acentos verde neón/cian.

## Tecnologías

- Next.js 16 con App Router y TypeScript estricto.
- React 19 y Motion para las interacciones y las transiciones ligadas al scroll.
- Canvas 2D nativo para el fondo ambiental del hero.
- Resend y Zod para el formulario de contacto.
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
| NEXT_PUBLIC_SITE_URL | URL pública para metadatos, sitemap y enlaces canónicos. |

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
app/              Rutas, metadatos, estilos globales y API de contacto
components/
  sections/       Secciones de contenido de la página
  motion/         Escenas de scroll, typing, cintas, red de partículas (field/) y puntero (pointer/)
  ui/             Formulario, acciones y navegación auxiliar
data/             Fuente única de proyectos, servicios, tecnologías y contacto
lib/              Idiomas, validación, cliente de Resend y motor de movimiento (motion/)
public/projects/  Imágenes reales de cada proyecto
tests/e2e/        Cobertura de navegación, motion, formulario y responsive
docs/             Investigación y dirección visual del portfolio
~~~

El contenido editable vive en data/. Añade proyectos, servicios o enlaces allí; las secciones los renderizan automáticamente.

## Animaciones

Las animaciones se ejecutan desde la primera carga en escritorio y móvil, sin botones de activación ni preferencias guardadas en el navegador. El canvas y las animaciones continuas se pausan cuando no están a la vista.

- **Entrada.** Se ve una vez por visita (lib/motion/intro.ts): no se repite al cambiar de idioma ni al recargar a mitad de página.
- **Scroll.** Un único bucle (lib/motion/scroll-stage.ts) suaviza el scroll y publica el progreso de cada escena en una variable CSS. Para animar una pieza, envuélvela en `<ScrollScene>` y escribe su transformación en app/motion.css a partir de `--p` (0 oculta, 1 en su sitio), siempre bajo `[data-scene]`: esa marca desaparece al terminar, así que una pieza asentada no tiene coste y sin JavaScript el contenido se ve entero. Con `pieces`, la escena reparte su progreso entre elementos de su interior, a la vez o escalonados. Los detalles que piden fijarse (rótulos que se descifran, tarjeta encendida en táctil) esperan con `whenCalm` a que el scroll baje de velocidad.
- **Filtro de proyectos.** components/ui/ProjectBrowser.tsx oculta las tarjetas que no tocan y lib/motion/reflow.ts mueve las demás a su nuevo hueco. Las fichas salen de `projectFilters` (data/projects.ts): un proyecto nuevo aparece en las que comparten alguna tecnología de su `stack`.
- **Puntero.** components/motion/pointer/ contiene la retícula, la lente y la luz de tarjetas y servicios (solo con ratón) y el foco táctil del móvil.

Con `prefers-reduced-motion` el contenido aparece directamente en su sitio, sin entrada, escenas ni efectos de puntero. Se mantienen a propósito el nombre escrito letra a letra, las cintas movidas por el scroll y la deriva lenta de la red.

## Formulario de contacto

POST /api/contact valida el contenido con Zod, limita los intentos, rechaza bots mediante honeypot y tiempo mínimo de interacción, escapa el HTML del email y usa una clave de idempotencia para evitar duplicados. La API se ejecuta en Node.js para poder usar Resend.

## Despliegue

El proyecto está preparado para Vercel:

1. Importa el repositorio en Vercel.
2. Añade las variables de entorno de producción.
3. Verifica el dominio remitente en Resend antes de usar CONTACT_FROM_EMAIL.
4. Publica el despliegue.

El build genera la página principal de forma estática y deja /api/contact como función dinámica.
