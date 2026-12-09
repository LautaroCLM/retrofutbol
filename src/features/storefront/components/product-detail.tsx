import type { CSSProperties } from "react";
import Link from "next/link";

import { Mark } from "@/components/ui/mark";
import { Price } from "@/components/ui/price";
import { Tag } from "@/components/ui/tag";
import { KIT_LABELS } from "@/features/catalog/products/labels";
import { FavoriteButton } from "@/features/favorites/components/favorite-button";
import { RecentlyViewed, TrackView } from "@/features/recently-viewed/recently-viewed";
import { ProductReviews, RatingLink } from "@/features/reviews/components/product-reviews";
import type { PublicReview } from "@/features/reviews/repository";
import { getPublicEnv } from "@/lib/env/public";
import { discountPercent } from "@/lib/format";

import { decadeLabel } from "../format";
import type { StoreProduct } from "../types";
import { Gallery } from "./gallery";
import { ProductCard } from "./product-card";
import { SizeChartSection } from "./size-chart";
import { AddToBag } from "@/features/cart/components/add-to-bag";

export function ProductDetail({
  product,
  related,
  reviews = [],
}: {
  product: StoreProduct;
  related: StoreProduct[];
  /** Opiniones publicadas de esta camiseta. */
  reviews?: PublicReview[];
}) {
  const percent = discountPercent(product.price, product.compareAtPrice);
  const soldOut = product.totalStock <= 0;
  const facts: [string, string | null][] = [
    ["Equipo", product.teamName],
    ["Temporada", product.seasonLabel],
    ["Tipo", KIT_LABELS[product.kitType] ?? null],
    ["Marca", product.brandName],
  ];

  return (
    <div className="mx-auto max-w-[var(--container-max)] px-3 pb-16 lg:px-8">
      <ol aria-label="Estás en" className="flex flex-wrap gap-2 py-3 text-sm text-muted">
        <li>
          <Link href="/">Inicio</Link>
        </li>
        <li className="before:mr-2 before:content-['/']">
          <Link href="/catalogo">Catálogo</Link>
        </li>
        <li aria-current="page" className="before:mr-2 before:content-['/']">
          {product.name}
        </li>
      </ol>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-start">
        <div className="entrada-foto relative">
          <Gallery images={product.images} name={product.name} />
          <FavoriteButton
            productId={product.id}
            productName={product.name}
            className="absolute top-3 right-3 z-[1] size-11"
          />
        </div>

        <div className="lg:sticky lg:top-20">
          {/* En el celular la ficha va sin recuadro, pegada a la galería. */}
          <Tag
            className="grid gap-4 max-lg:rounded-none max-lg:border-0 max-lg:bg-transparent max-lg:p-0"
            aria-labelledby="nombre"
          >
            {/* Solo el título y las marcas entran animados: el bloque de talles tiene la barra
                fija del celular, y una transformación en un ancestro la desacomodaría. */}
            <div className="entrada" style={{ "--orden": 1 } as CSSProperties}>
              <p className="stencil text-xs tracking-wide text-muted uppercase">
                {[product.teamName, product.seasonLabel, KIT_LABELS[product.kitType]]
                  .filter(Boolean)
                  .join(" · ")}
              </p>
              <div className="mt-1 grid grid-cols-[1fr_auto] items-baseline gap-3">
                <h1 id="nombre" className="display text-display-md leading-tight normal-case">
                  {product.name}
                </h1>
                <Price price={product.minPrice} compareAt={product.compareAtPrice} />
              </div>
              <RatingLink reviews={reviews} />
            </div>
            <div
              className="entrada flex flex-wrap gap-2 empty:hidden"
              style={{ "--orden": 2 } as CSSProperties}
            >
              {percent ? <Mark kind="oferta" percent={percent} /> : null}
              {product.isNew ? <Mark kind="nuevo" /> : null}
              {soldOut ? <Mark kind="agotado" /> : null}
            </div>
            <div>
              <p className="mb-2 font-bold">Talle</p>
              <AddToBag
                productId={product.id}
                price={product.price}
                sizes={product.sizes}
                turnstileSiteKey={getPublicEnv().NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? null}
              />
            </div>
          </Tag>
        </div>
      </div>

      {product.description || product.features.length > 0 ? (
        <section className="mt-12 max-w-2xl" aria-labelledby="desc">
          <h2 id="desc" className="display text-display-sm">
            Sobre esta camiseta
          </h2>
          {product.description ? (
            <p className="mt-3 whitespace-pre-line">{product.description}</p>
          ) : null}
          {product.features.length > 0 ? (
            <ul className="mt-3 list-disc pl-5">
              {product.features.map((f) => (
                <li key={f}>{f}</li>
              ))}
            </ul>
          ) : null}
        </section>
      ) : null}

      <section className="mt-12 max-w-2xl" aria-labelledby="ficha">
        <h2 id="ficha" className="display text-display-sm">
          Ficha técnica
        </h2>
        <dl className="mt-3 grid grid-cols-[8rem_1fr] gap-y-2 border-t border-border-subtle pt-3">
          {facts
            .filter((row): row is [string, string] => row[1] !== null)
            .map(([label, value]) => (
              <div key={label} className="contents">
                <dt className="text-muted">{label}</dt>
                <dd className="font-semibold">{value}</dd>
              </div>
            ))}
        </dl>
      </section>

      <SizeChartSection product={product} />

      <ProductReviews reviews={reviews} />

      {related.length > 0 ? (
        <section className="mt-14" aria-labelledby="rel">
          <div className="flex items-baseline justify-between gap-4">
            <h2 id="rel" className="display text-display-sm">
              Del mismo armario
            </h2>
            {product.decade !== null ? (
              <Link href={`/catalogo?epoca=${product.decade}`} className="font-semibold">
                Ver los {decadeLabel(product.decade)}
              </Link>
            ) : null}
          </div>
          <ul className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4 lg:gap-6">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </ul>
        </section>
      ) : null}

      <TrackView productId={product.id} />
      <RecentlyViewed exclude={product.id} className="mt-14" />
    </div>
  );
}
