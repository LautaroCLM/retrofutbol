/** Los favoritos solo guardan ids de producto, en el navegador: sin cuenta y sin datos personales. */
export const MAX_FAVORITES = 60;

const ID = /^[a-z0-9-]{1,130}$/;

/** Agrega al principio (lo último guardado se ve primero) o lo saca si ya estaba. */
export function toggleFavorite(ids: string[], id: string): string[] {
  if (!ID.test(id)) return ids;
  if (ids.includes(id)) return ids.filter((x) => x !== id);
  return [id, ...ids].slice(0, MAX_FAVORITES);
}

/** Lee lo guardado. Es entrada no confiable: lo que no encaja se descarta. */
export function parseFavorites(raw: string | null): string[] {
  if (!raw) return [];
  try {
    const data: unknown = JSON.parse(raw);
    if (!Array.isArray(data)) return [];
    const ids = data.filter((x): x is string => typeof x === "string" && ID.test(x));
    return [...new Set(ids)].slice(0, MAX_FAVORITES);
  } catch {
    return [];
  }
}
