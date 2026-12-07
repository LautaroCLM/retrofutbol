import Image from "next/image";
import Link from "next/link";

import { Mark } from "@/components/ui/mark";
import { Price } from "@/components/ui/price";
import { Tag } from "@/components/ui/tag";
import { discountPercent } from "@/lib/format";

import type { StoreProduct } from "../types";

/** Camiseta colgada en su gancho con la etiqueta del utilero debajo. */
export function ProductCard({ product, priority }: { product: StoreProduct; priority?: boolean }) {
  const cover = product.images[0];
  const percent = discountPercent(product.price, product.compareAtPrice);
  const soldOut = product.totalStock <= 0;
  const onlyOne = !soldOut && product.sizes.reduce((n, s) => n + s.stock, 0) === 1;
  const meta = [product.teamName, product.seasonLabel].filter(Boolean).join(" · ");

  return (
    <li className="relative pt-0.5 before:absolute before:inset-x-[-12px] before:top-0 before:h-[5px] before:bg-band">
      <Link href={`/catalogo/${product.id}`} className="group block no-underline">
        <div className="relative mx-auto mt-3 aspect-[4/5] w-[84%] overflow-hidden rounded-chapa bg-cream-200 transition-transform duration-[var(--dur-base)] ease-out group-hover:[transform:rotate(-1.2deg)] motion-reduce:transform-none">
          {cover ? (
            <Image
              src={cover.url}
              alt={cover.alt}
              fill
              sizes="(min-width: 1024px) 22vw, (min-width: 768px) 30vw, 45vw"
              placeholder={cover.blurDataUrl ? "blur" : "empty"}
              blurDataURL={cover.blurDataUrl ?? undefined}
              priority={priority}
              className="object-cover"
            />
          ) : (
            <span className="grid h-full place-items-center p-3 text-center text-[13px] text-muted">
              Foto próximamente
            </span>
          )}
          {soldOut ? <span className="absolute inset-0 bg-cream-50/55" aria-hidden="true" /> : null}
        </div>
        <Tag eyelet="sm" className="-mt-2.5 grid gap-1">
          <h3 className="display text-display-xs normal-case">{product.name}</h3>
          {meta ? <p className="text-[13px] font-semibold text-muted">{meta}</p> : null}
          <div className="mt-1 flex flex-wrap items-center gap-1.5">
            {soldOut ? <Mark kind="agotado" /> : null}
            {onlyOne ? <Mark kind="ultimo" /> : null}
            {percent ? <Mark kind="oferta" percent={percent} /> : null}
            {product.isNew && !soldOut ? <Mark kind="nuevo" /> : null}
          </div>
          <Price size="estante" price={product.minPrice} compareAt={product.compareAtPrice} />
        </Tag>
      </Link>
    </li>
  );
}
