import { parseIds, PRODUCT_ID, pushFirst } from "@/lib/ids";

/** Los favoritos solo guardan ids de producto, en el navegador: sin cuenta y sin datos personales. */
export const MAX_FAVORITES = 60;

/** Agrega al principio (lo último guardado se ve primero) o lo saca si ya estaba. */
export function toggleFavorite(ids: string[], id: string): string[] {
  if (!PRODUCT_ID.test(id)) return ids;
  if (ids.includes(id)) return ids.filter((x) => x !== id);
  return pushFirst(ids, id, MAX_FAVORITES);
}

export const parseFavorites = (raw: string | null) => parseIds(raw, MAX_FAVORITES);
