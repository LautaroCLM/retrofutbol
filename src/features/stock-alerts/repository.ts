import "server-only";

import { createHash } from "node:crypto";

import { FieldValue, Timestamp } from "firebase-admin/firestore";

import { adminDb } from "@/lib/firebase/admin";

import type { StockAlertInput } from "./schema";

const HOUR = 3_600_000;
export const MAX_PER_IP_PER_HOUR = 10;

const col = () => adminDb().collection("stockAlerts");

/** No se guarda la IP, solo una huella para limitar la frecuencia. */
export const hashIp = (ip: string) =>
  createHash("sha256").update(`trf-stock-alert:${ip}`).digest("hex").slice(0, 32);

/** Un pedido de aviso por persona, producto y talle: repetirlo no duplica nada. */
const alertId = (input: StockAlertInput) =>
  createHash("sha256")
    .update(`${input.productId}|${input.variantId}|${input.email}`)
    .digest("hex")
    .slice(0, 32);

export type SubscribeResult =
  | { ok: true; sizeLabel: string }
  | { ok: false; reason: "rate_limited" | "not_found" | "in_stock" };

type Variant = { id: string; sizeId: string; stock: number; isActive: boolean };

/** Anota el pedido de aviso. Solo para talles publicados, activos y sin stock. */
export async function subscribeStockAlert(
  input: StockAlertInput,
  ipHash: string,
  now = Date.now(),
): Promise<SubscribeResult> {
  const db = adminDb();
  const [product, recent] = await Promise.all([
    db.collection("products").doc(input.productId).get(),
    col()
      .where("ipHash", "==", ipHash)
      .where("createdAt", ">=", Timestamp.fromMillis(now - HOUR))
      .count()
      .get(),
  ]);
  if (recent.data().count >= MAX_PER_IP_PER_HOUR) return { ok: false, reason: "rate_limited" };
  if (!product.exists || product.get("status") !== "published") {
    return { ok: false, reason: "not_found" };
  }
  const variant = ((product.get("variants") ?? []) as Variant[]).find(
    (v) => v.id === input.variantId && v.isActive,
  );
  if (!variant) return { ok: false, reason: "not_found" };
  if (variant.stock > 0) return { ok: false, reason: "in_stock" };

  const size = await db.collection("sizes").doc(variant.sizeId).get();
  const sizeLabel = String(size.get("label") ?? variant.sizeId.toUpperCase());

  const ref = col().doc(alertId(input));
  const existing = await ref.get();
  if (existing.exists && existing.get("status") === "pending") return { ok: true, sizeLabel };
  await ref.set({
    productId: input.productId,
    productName: String(product.get("name")),
    variantId: variant.id,
    sizeLabel,
    email: input.email,
    status: "pending",
    ipHash,
    createdAt: FieldValue.serverTimestamp(),
    notifiedAt: null,
  });
  return { ok: true, sizeLabel };
}

export type PendingAlert = {
  id: string;
  productId: string;
  productName: string;
  variantId: string;
  sizeLabel: string;
  email: string;
  createdAtMs: number | null;
};

const toAlert = (d: FirebaseFirestore.QueryDocumentSnapshot): PendingAlert => ({
  id: d.id,
  productId: String(d.get("productId")),
  productName: String(d.get("productName")),
  variantId: String(d.get("variantId")),
  sizeLabel: String(d.get("sizeLabel")),
  email: String(d.get("email")),
  createdAtMs: d.get("createdAt")?.toMillis?.() ?? null,
});

export async function listPendingAlerts(): Promise<PendingAlert[]> {
  const snap = await col()
    .where("status", "==", "pending")
    .orderBy("createdAt", "desc")
    .limit(300)
    .get();
  return snap.docs.map(toAlert);
}

export async function countPendingAlerts(): Promise<number> {
  const agg = await col().where("status", "==", "pending").count().get();
  return agg.data().count;
}

export async function pendingAlertsFor(productId: string, variantId: string) {
  const snap = await col()
    .where("productId", "==", productId)
    .where("variantId", "==", variantId)
    .where("status", "==", "pending")
    .limit(200)
    .get();
  return snap.docs.map(toAlert);
}

export async function markAlertsNotified(ids: string[], by: string) {
  const batch = adminDb().batch();
  for (const id of ids) {
    batch.update(col().doc(id), {
      status: "notified",
      notifiedBy: by,
      notifiedAt: FieldValue.serverTimestamp(),
    });
  }
  await batch.commit();
}
