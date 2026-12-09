import type { CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";

import { Mark } from "@/components/ui/mark";
import { Price } from "@/components/ui/price";
import { FavoriteButton } from "@/features/favorites/components/favorite-button";
import { cx } from "@/lib/cx";
import { discountPercent } from "@/lib/format";

import type { StoreProduct } from "../types";

type Props = {
  product: StoreProduct;
  priority?: boolean;
  /** Lugar en la cascada de entrada (0, 1, 2…). Sin él, la tarjeta aparece al llegar con el scroll. */
  orden?: number;
  className?: string;
};

/** Cuántas tarjetas entran en cascada: las de la primera pantalla. */
export const CARDS_IN_CASCADE = 8;

export function ProductCard({ product, priority, orden, className }: Props) {
  const cover = product.images[0];
  const percent = discountPercent(product.price, product.compareAtPrice);
  const soldOut = product.totalStock <= 0;
  const onlyOne = !soldOut && product.sizes.reduce((n, s) => n + s.stock, 0) === 1;
  const meta = [product.seasonLabel, product.teamName].filter(Boolean).join(" · ");

  return (
    <li
      className={cx(orden === undefined ? "aparecer" : "entrada-tarjeta", "relative", className)}
      style={orden === undefined ? undefined : ({ "--orden": orden } as CSSProperties)}
    >
      {/* Fuera del enlace: un botón no puede ir dentro de otro elemento interactivo. */}
      <FavoriteButton
        productId={product.id}
        productName={product.name}
        className="absolute top-4 right-4 z-[1] sm:top-6 sm:right-6"
      />
      <Link
        href={`/catalogo/${product.id}`}
        className="group flex h-full flex-col gap-3 rounded-etiqueta border border-border-subtle bg-tag p-2.5 no-underline elevar sm:p-4"
      >
        <div className="relative aspect-[3/4] overflow-hidden rounded-chapa bg-cream-200">
          {cover ? (
            <Image
              src={cover.url}
              alt={cover.alt}
              fill
              sizes="(min-width: 1280px) 280px, (min-width: 768px) 30vw, 45vw"
              placeholder={cover.blurDataUrl ? "blur" : "empty"}
              blurDataURL={cover.blurDataUrl ?? undefined}
              priority={priority}
              className="object-cover transition-transform duration-500 ease-out group-hover:scale-105 motion-reduce:transform-none"
            />
          ) : (
            <span className="grid h-full place-items-center p-3 text-center text-sm text-muted">
              Foto próximamente
            </span>
          )}
          {soldOut ? <span className="absolute inset-0 bg-cream-50/55" aria-hidden="true" /> : null}
        </div>
        <div className="grid gap-1">
          {meta ? <p className="stencil text-[13px] text-action uppercase">{meta}</p> : null}
          <h3 className="display text-[17px] sm:text-display-xs">{product.name}</h3>
          <Price size="estante" price={product.minPrice} compareAt={product.compareAtPrice} />
          <div className="flex flex-wrap items-center gap-1.5 empty:hidden">
            {soldOut ? <Mark kind="agotado" /> : null}
            {onlyOne ? <Mark kind="ultimo" /> : null}
            {percent ? <Mark kind="oferta" percent={percent} /> : null}
            {product.isNew && !soldOut ? <Mark kind="nuevo" /> : null}
          </div>
        </div>
      </Link>
    </li>
  );
}
