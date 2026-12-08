import Image from "next/image";
import Link from "next/link";

import { Mark } from "@/components/ui/mark";
import { Price } from "@/components/ui/price";
import { discountPercent } from "@/lib/format";

import type { StoreProduct } from "../types";

export function ProductCard({ product, priority }: { product: StoreProduct; priority?: boolean }) {
  const cover = product.images[0];
  const percent = discountPercent(product.price, product.compareAtPrice);
  const soldOut = product.totalStock <= 0;
  const onlyOne = !soldOut && product.sizes.reduce((n, s) => n + s.stock, 0) === 1;
  const meta = [product.seasonLabel, product.teamName].filter(Boolean).join(" · ");

  return (
    <li>
      <Link
        href={`/catalogo/${product.id}`}
        className="group flex h-full flex-col gap-3 rounded-etiqueta border border-border-subtle bg-tag p-2.5 no-underline transition-transform duration-[var(--dur-fast)] ease-out hover:-translate-y-0.5 motion-reduce:transform-none sm:p-4"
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
              className="object-cover transition-transform duration-[var(--dur-base)] ease-out group-hover:scale-105 motion-reduce:transform-none"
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
