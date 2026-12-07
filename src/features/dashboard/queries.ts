import "server-only";

import { Timestamp } from "firebase-admin/firestore";

import { adminDb } from "@/lib/firebase/admin";

import type { OrderItem } from "@/features/orders/types";

import { findLowStock, type LowStockItem, type StockProduct } from "./low-stock";
import type { SaleOrder } from "./metrics";

/** Pedidos que cuentan como venta: pagados o posteriores, nunca pendientes ni cancelados. */
const SALE_STATUSES = ["paid", "preparing", "shipped", "ready_for_pickup", "delivered"];
const DEFAULT_LOW_STOCK = 2;
const LOW_STOCK_LIMIT = 15;

export async function getSales(startMs: number, endMs: number): Promise<SaleOrder[]> {
  const snap = await adminDb()
    .collection("orders")
    .where("status", "in", SALE_STATUSES)
    .where("createdAt", ">=", Timestamp.fromMillis(startMs))
    .where("createdAt", "<", Timestamp.fromMillis(endMs))
    .select("createdAt", "total", "items")
    .get();
  return snap.docs.map((d) => ({
    createdAtMs: (d.get("createdAt") as Timestamp).toMillis(),
    total: Number(d.get("total")),
    items: ((d.get("items") ?? []) as OrderItem[]).map((i) => ({
      productId: i.productId,
      productName: i.productName,
      quantity: i.quantity,
      lineTotal: i.lineTotal,
    })),
  }));
}

/** Talles publicados con stock bajo o agotado, con el total de alertas para mostrar «y N más». */
export async function getLowStock(): Promise<{ items: LowStockItem[]; total: number }> {
  const db = adminDb();
  const [products, sizes, settings] = await Promise.all([
    db
      .collection("products")
      .where("status", "==", "published")
      .select("name", "lowStockThreshold", "variants")
      .get(),
    db.collection("sizes").select("label").get(),
    db.doc("settings/store").get(),
  ]);
  const threshold = Number(settings.get("lowStockThreshold") ?? DEFAULT_LOW_STOCK);
  const all = findLowStock(
    products.docs.map(
      (d) =>
        ({
          id: d.id,
          name: String(d.get("name")),
          lowStockThreshold: (d.get("lowStockThreshold") as number | null) ?? null,
          variants: d.get("variants") ?? [],
        }) satisfies StockProduct,
    ),
    new Map(sizes.docs.map((s) => [s.id, String(s.get("label") ?? s.id)])),
    threshold,
  );
  return { items: all.slice(0, LOW_STOCK_LIMIT), total: all.length };
}
