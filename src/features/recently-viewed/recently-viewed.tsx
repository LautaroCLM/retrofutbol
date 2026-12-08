"use client";

import { useEffect, useMemo, useState } from "react";

import { getProductsByIds } from "@/features/storefront/actions";
import { ProductCard } from "@/features/storefront/components/product-card";
import type { StoreProduct } from "@/features/storefront/types";
import { pushFirst } from "@/lib/ids";
import { cx } from "@/lib/cx";
import { createLocalIdStore } from "@/lib/local-ids";

const MAX_VIEWED = 12;
const store = createLocalIdStore("trf-vistos-v1", MAX_VIEWED);

/** Anota la camiseta como vista. Va en la ficha; no dibuja nada. */
export function TrackView({ productId }: { productId: string }) {
  useEffect(() => {
    store.update((ids) => pushFirst(ids, productId, MAX_VIEWED));
  }, [productId]);
  return null;
}

/**
 * Fila deslizable con las últimas camisetas vistas en este dispositivo. `exclude` saca la que se
 * está mirando. Sin nada para mostrar, no ocupa lugar.
 */
export function RecentlyViewed({ exclude, className }: { exclude?: string; className?: string }) {
  const ids = store.useIds();
  const wanted = useMemo(() => ids.filter((id) => id !== exclude).slice(0, 8), [ids, exclude]);
  const key = JSON.stringify(wanted);
  const [products, setProducts] = useState<StoreProduct[]>([]);

  useEffect(() => {
    let cancelled = false;
    const list = JSON.parse(key) as string[];
    if (list.length === 0) return;
    getProductsByIds(list).then((next) => {
      if (!cancelled) setProducts(next);
    });
    return () => {
      cancelled = true;
    };
  }, [key]);

  const visible = products.filter((p) => wanted.includes(p.id));
  if (visible.length === 0) return null;

  return (
    <section aria-labelledby="vistos-t" className={className}>
      <h2 id="vistos-t" className="display text-display-sm">
        Vistas recientemente
      </h2>
      {/* En el celular se desliza; en la computadora, una fila de cuatro. */}
      <ul className="-mx-3 mt-6 flex snap-x snap-mandatory scroll-px-3 gap-3 overflow-x-auto px-3 pb-2 [scrollbar-width:none] lg:mx-0 lg:grid lg:grid-cols-4 lg:gap-6 lg:overflow-visible lg:px-0">
        {visible.map((p, i) => (
          <ProductCard
            key={p.id}
            product={p}
            className={cx(
              "w-[44%] shrink-0 snap-start sm:w-[30%] lg:w-auto",
              i >= 4 && "lg:hidden",
            )}
          />
        ))}
      </ul>
    </section>
  );
}
