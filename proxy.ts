import { NextResponse, type NextRequest } from "next/server";

/** Las fichas en español se publican en /proyectos; por dentro comparten ruta con los demás idiomas. */
const PUBLIC_CASES = "/proyectos";
const INTERNAL_CASES = "/es/projects";

// El español vive en la raíz y con direcciones en español: se sirve internamente desde "/es",
// y "/es" redirige a su dirección pública para no duplicar la misma página en dos URLs.
export function proxy(request: NextRequest) {
  const url = request.nextUrl.clone();
  const redirect = (pathname: string, hash = "") => {
    url.pathname = pathname;
    url.hash = hash;
    return NextResponse.redirect(url, 308);
  };

  switch (url.pathname) {
    case "/es":
      return redirect("/");
    // El listado de proyectos es una sección de la portada.
    case PUBLIC_CASES:
    case INTERNAL_CASES:
      return redirect("/", "projects");
    case "/en/projects":
      return redirect("/en", "projects");
  }
  if (url.pathname.startsWith(INTERNAL_CASES)) {
    return redirect(url.pathname.replace(INTERNAL_CASES, PUBLIC_CASES));
  }

  url.pathname = url.pathname === "/" ? "/es" : url.pathname.replace(PUBLIC_CASES, INTERNAL_CASES);
  return NextResponse.rewrite(url);
}

export const config = {
  matcher: ["/", "/es", "/es/projects/:path*", "/proyectos/:path*", "/en/projects"],
};
