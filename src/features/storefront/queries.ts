import "server-only";

import { cacheLife, cacheTag } from "next/cache";

import { SALE_STATUSES, type OrderItem } from "@/features/orders/types";
import { adminDb } from "@/lib/firebase/admin";
import { publicFileUrl } from "@/lib/firebase/storage";

import { CATALOG_TAG } from "./catalog-tag";
import type { StoreCategory, StoreProduct } from "./types";

type Raw = Record<string, unknown>;
const str = (v: unknown) => (typeof v === "string" ? v : null);
const num = (v: unknown, fallback = 0) => (typeof v === "number" ? v : fallback);

/** Unidades vendidas por producto, sumando los pedidos que cuentan como venta. */
async function getSoldUnits(): Promise<Map<string, number>> {
  const snap = await adminDb()
    .collection("orders")
    .where("status", "in", SALE_STATUSES)
    .select("items")
    .get();
  const units = new Map<string, number>();
  for (const order of snap.docs) {
    for (const item of (order.get("items") ?? []) as OrderItem[]) {
      units.set(item.productId, (units.get(item.productId) ?? 0) + item.quantity);
    }
  }
  return units;
}

/**
 * Todos los productos publicados. Firestore no tiene búsqueda de texto, y con un catálogo de cientos
 * de camisetas es más barato y simple traerlo entero una vez, cachearlo y filtrar en memoria
 * (ver docs/06-decisiones.md). Se recalcula al cambiar algo en el panel o cada 5 minutos.
 */
export async function getPublishedProducts(): Promise<StoreProduct[]> {
  "use cache";
  cacheTag(CATALOG_TAG);
  cacheLife({ stale: 60, revalidate: 300, expire: 3600 });

  const db = adminDb();
  const [productsSnap, sizesSnap, sold] = await Promise.all([
    db.collection("products").where("status", "==", "published").get(),
    db.collection("sizes").get(),
    getSoldUnits(),
  ]);
  const sizeInfo = new Map(
    sizesSnap.docs.map((d) => [
      d.id,
      { label: String(d.get("label")), sortOrder: num(d.get("sortOrder")) },
    ]),
  );

  return productsSnap.docs
    .map((doc): StoreProduct => {
      const p = doc.data() as Raw;
      const variants = (Array.isArray(p.variants) ? p.variants : []) as Raw[];
      const images = (Array.isArray(p.images) ? p.images : []) as Raw[];
      return {
        id: doc.id,
        name: String(p.name),
        description: str(p.description),
        features: (Array.isArray(p.features) ? p.features : []).map(String),
        categoryId: String(p.categoryId),
        categorySlug: str(p.categorySlug),
        teamId: str(p.teamId),
        teamName: str(p.teamName),
        seasonLabel: str(p.seasonLabel),
        decade: typeof p.decade === "number" ? p.decade : null,
        brandName: str(p.brandName),
        kitType: String(p.kitType),
        sizeChartId: str(p.sizeChartId),
        price: num(p.price),
        compareAtPrice: typeof p.compareAtPrice === "number" ? p.compareAtPrice : null,
        minPrice: num(p.minPrice, num(p.price)),
        isNew: p.isNew === true,
        isFeatured: p.isFeatured === true,
        totalStock: num(p.totalStock),
        soldUnits: sold.get(doc.id) ?? 0,
        publishedAtMs: (p.publishedAt as { toMillis?: () => number } | null)?.toMillis?.() ?? 0,
        sizes: variants
          .filter((v) => v.isActive === true)
          .map((v) => ({
            variantId: String(v.id),
            priceOverride: typeof v.priceOverride === "number" ? v.priceOverride : null,
            sizeId: String(v.sizeId),
            label: sizeInfo.get(String(v.sizeId))?.label ?? String(v.sizeId),
            stock: num(v.stock),
            sortOrder: sizeInfo.get(String(v.sizeId))?.sortOrder ?? 9999,
          }))
          .sort((a, b) => a.sortOrder - b.sortOrder),
        images: images
          .sort((a, b) => num(a.sortOrder) - num(b.sortOrder))
          .map((i) => ({
            url: publicFileUrl(String(i.storagePath)),
            alt: String(i.alt ?? p.name),
            width: typeof i.width === "number" ? i.width : null,
            height: typeof i.height === "number" ? i.height : null,
            blurDataUrl: str(i.blurDataUrl),
          })),
        seoTitle: str(p.seoTitle),
        seoDescription: str(p.seoDescription),
      };
    })
    .sort((a, b) => b.publishedAtMs - a.publishedAtMs);
}

/** Categorías visibles, para los filtros y los títulos. */
export async function getActiveCategories(): Promise<StoreCategory[]> {
  "use cache";
  cacheTag(CATALOG_TAG);
  cacheLife({ stale: 60, revalidate: 300, expire: 3600 });

  const snap = await adminDb().collection("categories").where("isActive", "==", true).get();
  return snap.docs
    .map((d) => ({
      id: d.id,
      name: String(d.get("name")),
      slug: String(d.get("slug")),
      sortOrder: num(d.get("sortOrder")),
    }))
    .sort((a, b) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name, "es"));
}

export async function getPublishedProduct(id: string): Promise<StoreProduct | null> {
  const all = await getPublishedProducts();
  return all.find((p) => p.id === id) ?? null;
}
