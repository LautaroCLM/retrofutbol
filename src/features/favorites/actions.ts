"use server";

import { getPublishedProducts } from "@/features/storefront/queries";
import type { StoreProduct } from "@/features/storefront/types";

import { parseFavorites } from "./favorites";

/** Datos actuales de las camisetas guardadas, en el mismo orden. Las que ya no se publican no vuelven. */
export async function getFavoriteProducts(raw: unknown): Promise<StoreProduct[]> {
  const ids = parseFavorites(JSON.stringify(Array.isArray(raw) ? raw : []));
  if (ids.length === 0) return [];
  const products = new Map((await getPublishedProducts()).map((p) => [p.id, p]));
  return ids.flatMap((id) => products.get(id) ?? []);
}
