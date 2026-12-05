export const STORE_NAV = [
  { href: "/catalogo", label: "Catálogo" },
  { href: "/catalogo#epocas", label: "Épocas" },
  { href: "/como-comprar", label: "Cómo comprar" },
  { href: "/ayuda", label: "Ayuda" },
] as const;

export const FOOTER_GROUPS = [
  {
    title: "Ayuda",
    links: [
      { href: "/ayuda/envios", label: "Envíos y retiro" },
      { href: "/ayuda/cambios", label: "Cambios y devoluciones" },
      { href: "/ayuda/talles", label: "Guía de talles" },
      { href: "/ayuda/preguntas-frecuentes", label: "Preguntas frecuentes" },
    ],
  },
  {
    title: "Tu pedido",
    links: [
      { href: "/pedido", label: "Seguir mi pedido" },
      { href: "/ayuda/pagos", label: "Formas de pago" },
    ],
  },
  {
    title: "Legales",
    links: [
      { href: "/legales/terminos", label: "Términos y condiciones" },
      { href: "/legales/privacidad", label: "Privacidad" },
      { href: "/legales/defensa-del-consumidor", label: "Defensa del consumidor" },
    ],
  },
] as const;
