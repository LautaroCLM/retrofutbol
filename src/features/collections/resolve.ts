import type { StoreProduct } from "@/features/storefront/types";

import type { CollectionInput } from "./schema";

type WithId = Pick<CollectionInput, "name" | "description" | "productIds"> & { id: string };

export type StoreCollection = {
  id: string;
  name: string;
  description: string | null;
  products: StoreProduct[];
};

/**
 * Cruza cada colección con el catálogo publicado, en el orden elegido. Las camisetas que no se
 * publican no aparecen, y una colección sin ninguna visible no se muestra.
 */
export function resolveCollections(collections: WithId[], all: StoreProduct[]): StoreCollection[] {
  const byId = new Map(all.map((p) => [p.id, p]));
  return collections.flatMap((c) => {
    const products = c.productIds.flatMap((id) => byId.get(id) ?? []);
    return products.length > 0
      ? [{ id: c.id, name: c.name, description: c.description, products }]
      : [];
  });
}
