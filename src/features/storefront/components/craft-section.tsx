import Image from "next/image";

const FACTS = [
  { value: "Envíos a todo el país", label: "Gratis y en el día en CABA" },
  { value: "Retiro", label: "En persona, a coordinar" },
  { value: "Guía de talles", label: "Medidas de cada modelo" },
] as const;

/** Bloque de marca: detalle de tela y cuello, con los datos de envío y talles. */
export function CraftSection() {
  return (
    <section
      aria-labelledby="detalles-t"
      className="mx-auto max-w-[var(--container-max)] px-3 pb-16 lg:px-8"
    >
      <div className="aparecer grid overflow-hidden rounded-panel border border-border-subtle bg-tag lg:grid-cols-2">
        <div className="relative aspect-[4/3] lg:aspect-auto lg:min-h-[26rem]">
          <Image
            src="/brand/cuello-detalle.webp"
            alt="Detalle del cuello en V tejido y la costura de una camiseta retro celeste"
            fill
            sizes="(min-width: 1280px) 640px, (min-width: 1024px) 50vw, 100vw"
            className="object-cover"
          />
        </div>
        <div className="flex flex-col justify-center gap-5 p-6 py-10 sm:p-10 lg:p-12">
          <p className="self-start rounded-pill bg-selected-soft px-3 py-1 text-xs font-semibold tracking-wide text-action uppercase">
            Detalles de época
          </p>
          <h2 id="detalles-t" className="display max-w-md text-display-sm">
            Cada costura cuenta una época.
          </h2>
          <p className="max-w-md text-muted">
            Cuellos, bastones y colores como los de la cancha de entonces. Elegí tu camiseta, revisá
            las medidas de su modelo y recibila en tu casa.
          </p>
          <dl className="grid gap-4 border-t border-border-subtle pt-5 sm:grid-cols-3">
            {FACTS.map((fact) => (
              <div key={fact.value} className="grid gap-0.5">
                <dt className="display text-base">{fact.value}</dt>
                <dd className="text-sm text-muted">{fact.label}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
