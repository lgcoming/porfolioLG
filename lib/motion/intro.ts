/**
 * La presentación completa se ve una vez por visita. Al cambiar de idioma React vuelve a
 * montar la página y limpia los atributos de <html>, así que lo recordado vive aquí y se
 * marca de nuevo al montar. Con `data-intro="done"` motion.css omite la entrada.
 */
let seen = false;

export const isIntroSeen = () => seen;

export function markIntroSeen() {
  seen = true;
  document.documentElement.dataset.intro = "done";
}
