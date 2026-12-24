import { holdReadingPosition } from "@/lib/motion/reading-position";

/**
 * Cambiar de idioma monta la página de nuevo, pero es la misma: ni se mueve lo que se está
 * leyendo ni se repiten las entradas. Lo cierra la página que llega, tarde lo que tarde.
 */
type Translation = {
  path: string;
  position: ReturnType<typeof holdReadingPosition>;
  arrive: () => void;
};

let current: Translation | null = null;

function close() {
  current?.position.release();
  current = null;
}

/** Al montarse, las entradas por tiempo preguntan aquí si su página solo se está traduciendo. */
export const isTranslating = () => current !== null;

/** Se cumple cuando la página traducida está montada y en su sitio. */
export function startTranslation(path: string) {
  close();
  return new Promise<void>((arrive) => {
    current = { path, position: holdReadingPosition(), arrive };
  });
}

/** La llama cada página al montarse. Si no es la traducción que se esperaba, ya no se espera. */
export function finishTranslation(path: string) {
  if (current?.path !== path) {
    close();
    return;
  }
  current.position.restore();
  current.arrive();
  // El resto de la página se está montando y todavía tiene que poder preguntar.
  queueMicrotask(close);
}
