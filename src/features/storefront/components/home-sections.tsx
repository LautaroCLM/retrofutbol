import Link from "next/link";
import { connection } from "next/server";

import { buttonClasses } from "@/components/ui/button";
import { LockerDoor } from "@/components/ui/locker-door";

import { buildFacets } from "../filters";
import { decadeLabel } from "../format";
import { getPublishedProducts } from "../queries";
import { ProductCard } from "./product-card";

/** Épocas disponibles y novedades, calculadas del catálogo publicado. */
export async function HomeSections() {
  await connection();
  const all = await getPublishedProducts();
  const decades = buildFacets(all).decades;
  const latest = all.slice(0, 8);

  if (all.length === 0) {
    return (
      <p className="py-16 text-center text-muted">
        Estamos cargando el catálogo. Volvé en unos días.
      </p>
    );
  }
  return (
    <>
      {decades.length > 0 ? (
        <section
          aria-labelledby="epocas-t"
          className="mx-auto max-w-[var(--container-max)] px-3 py-10 lg:px-8"
        >
          <h2 id="epocas-t" className="display text-display-sm">
            Elegí tu época
          </h2>
          <nav
            aria-label="Épocas"
            className="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-5 lg:max-w-3xl"
          >
            {decades.map((d) => (
              <LockerDoor
                key={d.value}
                href={`/catalogo?epoca=${d.value}`}
                decade={decadeLabel(d.value)}
                count={d.count}
              />
            ))}
          </nav>
        </section>
      ) : null}
      <section
        aria-labelledby="nuevas-t"
        className="mx-auto max-w-[var(--container-max)] px-3 pb-16 lg:px-8"
      >
        <div className="flex items-baseline justify-between gap-4">
          <h2 id="nuevas-t" className="display text-display-sm">
            Recién llegadas
          </h2>
          <Link href="/catalogo" className="font-semibold">
            Ver todo
          </Link>
        </div>
        <ul className="mt-6 grid grid-cols-2 gap-x-3 gap-y-10 overflow-x-clip md:grid-cols-3 lg:grid-cols-4 lg:gap-x-6">
          {latest.map((p, i) => (
            <ProductCard key={p.id} product={p} priority={i < 2} />
          ))}
        </ul>
        <div className="mt-10 text-center">
          <Link href="/catalogo" className={buttonClasses({ variant: "secundario" })}>
            Ver todo el catálogo
          </Link>
        </div>
      </section>
    </>
  );
}
