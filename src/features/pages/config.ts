/** Páginas institucionales: la lista es fija (los links del pie y de las fichas apuntan a estas) y el texto lo edita el equipo. */
export type PageDef = { slug: string; title: string; path: string };

export const PAGE_DEFS: PageDef[] = [
  { slug: "como-comprar", title: "Cómo comprar", path: "/como-comprar" },
  { slug: "envios", title: "Envíos y retiro", path: "/ayuda/envios" },
  { slug: "cambios", title: "Cambios y devoluciones", path: "/ayuda/cambios" },
  { slug: "talles", title: "Guía de talles", path: "/ayuda/talles" },
  {
    slug: "preguntas-frecuentes",
    title: "Preguntas frecuentes",
    path: "/ayuda/preguntas-frecuentes",
  },
  { slug: "pagos", title: "Formas de pago", path: "/ayuda/pagos" },
  { slug: "terminos", title: "Términos y condiciones", path: "/legales/terminos" },
  { slug: "privacidad", title: "Política de privacidad", path: "/legales/privacidad" },
  {
    slug: "defensa-del-consumidor",
    title: "Defensa del consumidor",
    path: "/legales/defensa-del-consumidor",
  },
];

export const getPageDef = (slug: string) => PAGE_DEFS.find((p) => p.slug === slug);
/** Dentro de /ayuda y /legales solo valen las páginas de ese grupo. */
export const pagesIn = (group: "ayuda" | "legales") =>
  PAGE_DEFS.filter((p) => p.path.startsWith(`/${group}/`));
