import Link from "next/link";

const SERVICES = [
  { href: "/ayuda/envios", title: "Envíos a todo el país", text: "Por Correo Argentino." },
  { href: "/ayuda/envios", title: "Retiro en persona", text: "Si preferís pasar a buscarla." },
  { href: "/ayuda/talles", title: "Guía de talles", text: "Revisá las medidas antes de elegir." },
] as const;

/** Cómo recibís y elegís tu camiseta, con enlace al detalle de cada tema. */
export function ServiceBand() {
  return (
    <section
      aria-label="Envíos y talles"
      className="mx-auto max-w-[var(--container-max)] px-3 pb-16 lg:px-8"
    >
      <ul className="grid divide-y divide-border-subtle rounded-panel border border-border-subtle bg-tag sm:grid-cols-3 sm:divide-x sm:divide-y-0">
        {SERVICES.map((service) => (
          <li key={service.title}>
            <Link href={service.href} className="group grid gap-1 p-6 no-underline lg:p-8">
              <span className="display text-lg group-hover:text-action">{service.title}</span>
              <span className="text-muted">{service.text}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
