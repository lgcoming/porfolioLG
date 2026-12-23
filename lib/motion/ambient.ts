/** Adornos con animación infinita. */
const AMBIENT = ".orbit, .beam, .scroll-cue, .typing-name";

/**
 * Las animaciones infinitas se recalculan en cada fotograma aunque nadie las vea: fuera
 * de pantalla reciben `data-asleep` y motion.css las detiene.
 */
export function watchAmbient() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(({ target, isIntersecting }) => target.toggleAttribute("data-asleep", !isIntersecting));
  });
  document.querySelectorAll(AMBIENT).forEach((element) => observer.observe(element));
  return () => observer.disconnect();
}
