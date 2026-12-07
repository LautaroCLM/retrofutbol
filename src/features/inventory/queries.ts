import "server-only";

import { Timestamp, type Query } from "firebase-admin/firestore";

import { adminDb } from "@/lib/firebase/admin";

import type { MovementKind } from "./movements";

export type StockRow = {
  productId: string;
  name: string;
  status: string;
  threshold: number;
  variants: { id: string; label: string; stock: number }[];
};

const DEFAULT_LOW_STOCK = 2;

/** Stock por producto y talle activo (sin archivados), ordenado por nombre. */
export async function listStock(): Promise<StockRow[]> {
  const db = adminDb();
  const [products, sizes, settings] = await Promise.all([
    db.collection("products").select("name", "status", "variants", "lowStockThreshold").get(),
    db.collection("sizes").select("label").get(),
    db.doc("settings/store").get(),
  ]);
  const labels = new Map(sizes.docs.map((s) => [s.id, String(s.get("label") ?? s.id)]));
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
      variants: ((d.get("variants") ?? []) as V[])
        .filter((v) => v.isActive)
        .map((v) => ({
          id: v.id,
          label: [labels.get(v.sizeId) ?? v.sizeId, v.optionLabel].filter(Boolean).join(" · "),
          stock: v.stock,
        })),
    }))
    .sort((a, b) => a.name.localeCompare(b.name, "es"));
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
