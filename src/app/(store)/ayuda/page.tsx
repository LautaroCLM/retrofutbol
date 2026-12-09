import type { CSSProperties } from "react";
import Link from "next/link";

import { pagesIn } from "@/features/pages/config";

export const metadata = {
  title: "Ayuda",
  description:
    "Envíos, cambios, talles, formas de pago y preguntas frecuentes de Todo Retro Fútbol.",
};

const links = [
  { href: "/como-comprar", label: "Cómo comprar" },
  ...pagesIn("ayuda").map((p) => ({ href: p.path, label: p.title })),
  { href: "/pedido", label: "Seguir mi pedido" },
  { href: "/contacto", label: "Contacto" },
];

export default function AyudaIndex() {
  return (
    <section className="mx-auto grid max-w-2xl gap-6 px-3 pt-8 pb-16">
      <h1 className="entrada display text-display-lg">Ayuda</h1>
      <p className="entrada" style={{ "--orden": 1 } as CSSProperties}>
        Todo lo que necesitás saber para comprar tu camiseta. Si no encontrás tu respuesta,
        escribinos.
      </p>
      <ul
        className="cascada divide-y divide-border-subtle border-y border-border-subtle"
        style={{ "--desde": 2 } as CSSProperties}
      >
        {links.map((p) => (
          <li key={p.href}>
            <Link
              href={p.href}
              className="flex min-h-14 items-center py-3 font-semibold no-underline"
            >
              {p.label}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
