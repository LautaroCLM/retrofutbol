"use client";

import { createLocalIdStore } from "@/lib/local-ids";

import { MAX_FAVORITES, toggleFavorite } from "./favorites";

const store = createLocalIdStore("trf-favoritos-v1", MAX_FAVORITES);

/** Favoritos del navegador. En el servidor (y antes de hidratar) no hay ninguno. */
export function useFavorites() {
  const ids = store.useIds();
  return {
    ids,
    count: ids.length,
    has: (id: string) => ids.includes(id),
    toggle: (id: string) => store.update((current) => toggleFavorite(current, id)),
  };
}
