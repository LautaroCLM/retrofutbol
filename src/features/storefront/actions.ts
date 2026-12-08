"use server";

import { parseIds } from "@/lib/ids";

import { getPublishedProducts } from "./queries";
import type { StoreProduct } from "./types";

/**
 * Datos actuales de las camisetas que el navegador tiene guardadas (favoritos, vistos), en el
 * mismo orden. Las que ya no se publican no vuelven.
 */
export async function getProductsByIds(raw: unknown): Promise<StoreProduct[]> {
  const ids = parseIds(JSON.stringify(Array.isArray(raw) ? raw : []), 60);
  if (ids.length === 0) return [];
  const products = new Map((await getPublishedProducts()).map((p) => [p.id, p]));
  return ids.flatMap((id) => products.get(id) ?? []);
}
