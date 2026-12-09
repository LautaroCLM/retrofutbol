"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

import { buttonClasses } from "@/components/ui/button";
import { getProductsByIds } from "@/features/storefront/actions";
import { CARDS_IN_CASCADE, ProductCard } from "@/features/storefront/components/product-card";
import type { StoreProduct } from "@/features/storefront/types";

import { useFavorites } from "../favorites-store";

export function FavoritesView() {
  const favorites = useFavorites();
  const [products, setProducts] = useState<StoreProduct[] | null>(null);
  const key = useMemo(() => JSON.stringify(favorites.ids), [favorites.ids]);

  // Precios y stock se piden al servidor: lo guardado son solo los ids.
  useEffect(() => {
    let cancelled = false;
    if (favorites.ids.length === 0) return;
    getProductsByIds(JSON.parse(key)).then((next) => {
      if (!cancelled) setProducts(next);
    });
    return () => {
      cancelled = true;
    };
  }, [key, favorites.ids.length]);

  if (favorites.ids.length === 0) {
    return (
      <div className="grid justify-items-start gap-4 py-10">
        <h2 className="display text-display-sm">Todavía no guardaste camisetas</h2>
        <p className="max-w-md text-muted">
          Tocá el corazón de una camiseta para guardarla acá y volver a verla cuando quieras. Se
          guardan en este dispositivo.
        </p>
        <Link href="/catalogo" className={buttonClasses({})}>
          Ver el catálogo
        </Link>
      </div>
    );
  }

  if (products === null) {
    return <div className="min-h-[40dvh]" aria-busy="true" />;
  }

  // Quitar un favorito desde acá lo saca de la lista al momento.
  const visible = products.filter((p) => favorites.has(p.id));
  const missing = favorites.ids.length - products.length;

  return (
    <>
      <p className="text-muted">
        {visible.length} {visible.length === 1 ? "camiseta guardada" : "camisetas guardadas"} en
        este dispositivo.
        {missing > 0
          ? ` ${missing === 1 ? "Una ya no está" : `${missing} ya no están`} en la tienda.`
          : ""}
      </p>
      <ul className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4 lg:gap-6">
        {visible.map((p, i) => (
          <ProductCard key={p.id} product={p} orden={i < CARDS_IN_CASCADE ? i : undefined} />
        ))}
      </ul>
    </>
  );
}
