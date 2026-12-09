import "server-only";

import { Timestamp, type Query } from "firebase-admin/firestore";

import { SALE_STATUSES } from "@/features/orders/types";
import { adminDb } from "@/lib/firebase/admin";

import { getAllCosts } from "./costs";
import type { MovementKind } from "./movements";
import type { StockRow } from "./organize";
import { SALES_WINDOW_DAYS, type RestockVariant } from "./restock";

export type { StockRow } from "./organize";

const DEFAULT_LOW_STOCK = 2;

/** Stock por producto y talle activo (sin archivados), con lo necesario para ordenar el depósito. */
export async function listStock(): Promise<StockRow[]> {
  const db = adminDb();
  const [products, sizes, categories, settings] = await Promise.all([
    db
      .collection("products")
      .select(
        "name",
        "status",
        "variants",
        "lowStockThreshold",
        "teamName",
        "seasonLabel",
        "decade",
        "categoryId",
        "stockLocation",
      )
      .get(),
    db.collection("sizes").select("label", "sortOrder").get(),
    db.collection("categories").select("name").get(),
    db.doc("settings/store").get(),
  ]);
  const sizeInfo = new Map(
    sizes.docs.map((s) => [
      s.id,
      { label: String(s.get("label") ?? s.id), order: Number(s.get("sortOrder") ?? 999) },
    ]),
  );
  const categoryNames = new Map(categories.docs.map((c) => [c.id, String(c.get("name"))]));
  const global = Number(settings.get("lowStockThreshold") ?? DEFAULT_LOW_STOCK);
  type V = {
    id: string;
    sizeId: string;
    optionLabel: string | null;
    isActive: boolean;
    stock: number;
  };
  return products.docs
    .filter((d) => d.get("status") !== "archived")
    .map((d) => ({
      productId: d.id,
      name: String(d.get("name")),
      status: String(d.get("status")),
      threshold: (d.get("lowStockThreshold") as number | null) ?? global,
      teamName: (d.get("teamName") as string | null) ?? null,
      seasonLabel: (d.get("seasonLabel") as string | null) ?? null,
      decade: (d.get("decade") as number | null) ?? null,
      categoryName: categoryNames.get(String(d.get("categoryId"))) ?? null,
      location: (d.get("stockLocation") as string | null) ?? null,
      variants: ((d.get("variants") ?? []) as V[])
        .filter((v) => v.isActive)
        .map((v) => {
          const size = sizeInfo.get(v.sizeId);
          return {
            id: v.id,
            label: [size?.label ?? v.sizeId, v.optionLabel].filter(Boolean).join(" · "),
            sizeOrder: size?.order ?? 999,
            stock: v.stock,
          };
        }),
    }))
    .sort((a, b) => a.name.localeCompare(b.name, "es"));
}

/** Ubicación en el depósito de cada producto pedido, para preparar el pedido sin buscar. */
export async function getStockLocations(productIds: string[]): Promise<Record<string, string>> {
  const ids = [...new Set(productIds)];
  if (ids.length === 0) return {};
  const db = adminDb();
  const snaps = await db.getAll(...ids.map((id) => db.collection("products").doc(id)), {
    fieldMask: ["stockLocation"],
  });
  return Object.fromEntries(
    snaps.flatMap((s) => {
      const location = s.get("stockLocation") as string | null | undefined;
      return location ? [[s.id, location]] : [];
    }),
  );
}

export type MovementRow = {
  id: string;
  productId: string;
  variantId: string;
  kind: MovementKind;
  quantity: number;
  stockAfter: number;
  note: string | null;
  atMs: number | null;
};

type Filter = {
  productId: string | null;
  kind: MovementKind | null;
  fromMs: number | null;
  toMs: number | null;
};

export const MOVEMENTS_LIMIT = 100;

/** Libro de movimientos, más nuevos primero. */
export async function listMovements(f: Filter): Promise<MovementRow[]> {
  let query: Query = adminDb().collection("inventoryMovements");
  if (f.productId) query = query.where("productId", "==", f.productId);
  if (f.kind) query = query.where("kind", "==", f.kind);
  if (f.fromMs !== null) query = query.where("createdAt", ">=", Timestamp.fromMillis(f.fromMs));
  if (f.toMs !== null) query = query.where("createdAt", "<", Timestamp.fromMillis(f.toMs));
  const snap = await query.orderBy("createdAt", "desc").limit(MOVEMENTS_LIMIT).get();
  return snap.docs.map((d) => ({
    id: d.id,
    productId: String(d.get("productId")),
    variantId: String(d.get("variantId")),
    kind: d.get("kind") as MovementKind,
    quantity: Number(d.get("quantity")),
    stockAfter: Number(d.get("stockAfter")),
    note: (d.get("note") as string | null) ?? null,
    atMs: d.get("createdAt")?.toMillis?.() ?? null,
  }));
}

/**
 * Datos para la reposición y el valor del stock: cada talle activo (sin archivados) con su precio,
 * costo, ventas recientes y gente esperando aviso.
 */
export async function listRestockData(): Promise<RestockVariant[]> {
  const db = adminDb();
  const since = Date.now() - SALES_WINDOW_DAYS * 24 * 60 * 60 * 1000;
  const [products, sizes, settings, orders, alerts, costs] = await Promise.all([
    db
      .collection("products")
      .select("name", "status", "price", "variants", "lowStockThreshold")
      .get(),
    db.collection("sizes").select("label", "sortOrder").get(),
    db.doc("settings/store").get(),
    // Mismo criterio que «más vendidas» de la tienda: pedidos pagados o posteriores.
    db.collection("orders").where("status", "in", SALE_STATUSES).select("items", "createdAt").get(),
    db
      .collection("stockAlerts")
      .where("status", "==", "pending")
      .select("productId", "variantId")
      .get(),
    getAllCosts(),
  ]);
  const sizeInfo = new Map(
    sizes.docs.map((s) => [
      s.id,
      { label: String(s.get("label") ?? s.id), order: Number(s.get("sortOrder") ?? 999) },
    ]),
  );
  const global = Number(settings.get("lowStockThreshold") ?? DEFAULT_LOW_STOCK);
  const sold = new Map<string, number>();
  for (const o of orders.docs) {
    if ((o.get("createdAt")?.toMillis?.() ?? 0) < since) continue;
    for (const i of (o.get("items") ?? []) as {
      productId: string;
      variantId: string;
      quantity: number;
    }[]) {
      const k = `${i.productId}|${i.variantId}`;
      sold.set(k, (sold.get(k) ?? 0) + i.quantity);
    }
  }
  const waiting = new Map<string, number>();
  for (const a of alerts.docs) {
    const k = `${a.get("productId")}|${a.get("variantId")}`;
    waiting.set(k, (waiting.get(k) ?? 0) + 1);
  }
  type V = {
    id: string;
    sizeId: string;
    optionLabel: string | null;
    isActive: boolean;
    stock: number;
    priceOverride: number | null;
  };
  return products.docs
    .filter((d) => d.get("status") !== "archived")
    .flatMap((d) => {
      const price = Number(d.get("price") ?? 0);
      const threshold = (d.get("lowStockThreshold") as number | null) ?? global;
      return ((d.get("variants") ?? []) as V[])
        .filter((v) => v.isActive)
        .map((v) => {
          const size = sizeInfo.get(v.sizeId);
          const k = `${d.id}|${v.id}`;
          return {
            productId: d.id,
            productName: String(d.get("name")),
            published: d.get("status") === "published",
            variantId: v.id,
            label: [size?.label ?? v.sizeId, v.optionLabel].filter(Boolean).join(" · "),
            sizeOrder: size?.order ?? 999,
            stock: v.stock,
            threshold,
            price: v.priceOverride ?? price,
            cost: costs.get(d.id) ?? null,
            sold: sold.get(k) ?? 0,
            waiting: waiting.get(k) ?? 0,
          };
        });
    });
}
