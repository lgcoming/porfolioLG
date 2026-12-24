/** Persona que hace la petición, según la cabecera que pone el alojamiento. */
export function getIdentifier(request: Request) {
  return request.headers.get("x-forwarded-for")?.split(",")[0]?.trim()
    ?? request.headers.get("x-real-ip")
    ?? "unknown";
}

/**
 * Límite de peticiones por persona, en memoria. Cada instancia del servidor lleva su cuenta:
 * frena a quien insiste, pero no es un tope global.
 */
export function createRateLimiter({ windowMs, max }: { windowMs: number; max: number }) {
  const attempts = new Map<string, number[]>();

  return function isRateLimited(identifier: string, now: number) {
    const recent = (attempts.get(identifier) ?? []).filter((timestamp) => now - timestamp < windowMs);
    recent.push(now);
    attempts.set(identifier, recent);

    // Elimina periódicamente claves caducadas para que el límite en memoria no crezca sin fin.
    if (attempts.size > 500) {
      for (const [key, timestamps] of attempts) {
        if (!timestamps.some((timestamp) => now - timestamp < windowMs)) attempts.delete(key);
      }
    }

    return recent.length > max;
  };
}
