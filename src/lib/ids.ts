/** Formato de id de producto (es también su slug). */
export const PRODUCT_ID = /^[a-z0-9-]{1,130}$/;

/** Lee una lista de ids guardada. Es entrada no confiable: lo que no encaja se descarta. */
export function parseIds(raw: string | null, max: number): string[] {
  if (!raw) return [];
  try {
    const data: unknown = JSON.parse(raw);
    if (!Array.isArray(data)) return [];
    const ids = data.filter((x): x is string => typeof x === "string" && PRODUCT_ID.test(x));
    return [...new Set(ids)].slice(0, max);
  } catch {
    return [];
  }
}

/** Pone el id primero (sin repetirlo) y recorta al máximo. */
export function pushFirst(ids: string[], id: string, max: number): string[] {
  if (!PRODUCT_ID.test(id)) return ids;
  if (ids[0] === id) return ids;
  return [id, ...ids.filter((x) => x !== id)].slice(0, max);
}
