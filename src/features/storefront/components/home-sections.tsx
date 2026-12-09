import Link from "next/link";
import { connection } from "next/server";

import { buttonClasses } from "@/components/ui/button";
import { CollectionCard } from "@/features/collections/components/collection-card";
import { getActiveCollections } from "@/features/collections/repository";
import { resolveCollections } from "@/features/collections/resolve";
import { RecentlyViewed } from "@/features/recently-viewed/recently-viewed";

import { buildFacets } from "../filters";
import { getPublishedProducts } from "../queries";
import { EraCard } from "./era-card";
import { HomeHero } from "./home-hero";
import { InstagramSection } from "./instagram-section";
import { ProductCard } from "./product-card";
import { CraftSection } from "./craft-section";

/** Portada, épocas y novedades, calculadas del catálogo publicado. */
export async function HomeSections() {
  await connection();
  const [all, active] = await Promise.all([getPublishedProducts(), getActiveCollections()]);
  const collections = resolveCollections(active, all).slice(0, 6);
  const decades = buildFacets(all).decades;
  const latest = all.slice(0, 8);

  if (all.length === 0) {
    return (
      <>
        <HomeHero />
        <p className="py-16 text-center text-muted">
          Estamos cargando el catálogo. Volvé en unos días.
        </p>
      </>
    );
  }
  return (
    <>
      <HomeHero />
      {decades.length > 0 ? (
        <section
          id="epocas"
          aria-labelledby="epocas-t"
          className="mx-auto max-w-[var(--container-max)] scroll-mt-16 px-3 py-12 lg:px-8 lg:py-16"
        >
          <h2 id="epocas-t" className="aparecer display text-display-sm">
            Elegí tu época
          </h2>
          <p className="mt-1 text-muted">Buscá tu camiseta por la década que más te marcó.</p>
          <div className="mt-5 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4 lg:gap-4">
            {decades.map((d) => (
              <div key={d.value} className="aparecer">
                <EraCard
                  decade={d.value}
                  count={d.count}
                  cover={all.find((p) => p.decade === d.value && p.images.length > 0)?.images[0]}
                />
              </div>
            ))}
          </div>
        </section>
      ) : null}
      {collections.length > 0 ? (
        <section
          id="colecciones"
          aria-labelledby="colecciones-t"
          className="mx-auto max-w-[var(--container-max)] scroll-mt-16 px-3 pb-12 lg:px-8 lg:pb-16"
        >
          <h2 id="colecciones-t" className="aparecer display text-display-sm">
            Colecciones
          </h2>
          <p className="mt-1 text-muted">
            Camisetas agrupadas por historia: torneos, épocas e ídolos.
          </p>
          <div className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-3 lg:gap-6">
            {collections.map((c) => (
              <div key={c.id} className="aparecer">
                <CollectionCard collection={c} />
              </div>
            ))}
          </div>
        </section>
      ) : null}
      <section
        aria-labelledby="nuevas-t"
        className="mx-auto max-w-[var(--container-max)] px-3 py-8 pb-16 lg:px-8"
      >
        <div className="aparecer flex items-baseline justify-between gap-4">
          <h2 id="nuevas-t" className="display text-display-sm">
            Recién llegadas
          </h2>
          <Link href="/catalogo" className="font-semibold text-action">
            Ver todo
          </Link>
        </div>
        <ul className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4 lg:gap-6">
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
      <RecentlyViewed className="mx-auto max-w-[var(--container-max)] px-3 pb-16 lg:px-8" />
      <CraftSection />
      <InstagramSection />
    </>
  );
}
