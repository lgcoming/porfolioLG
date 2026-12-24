/**
 * Filtro elegido en la rejilla de proyectos. Vive fuera del componente porque la portada se
 * vuelve a montar al cambiar de idioma y al volver de una ficha.
 */
let remembered: string | null = null;

export const rememberedFilter = () => remembered;

export function rememberFilter(filter: string | null) {
  remembered = filter;
}

/** Suelta el filtro si deja fuera al proyecto que se está viendo: al volver, su tarjeta tiene que estar. */
export function keepFilterFor(filters: readonly string[]) {
  if (remembered && !filters.includes(remembered)) remembered = null;
}
