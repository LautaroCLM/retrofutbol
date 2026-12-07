import "server-only";

import { FieldValue } from "firebase-admin/firestore";

import { adminDb } from "@/lib/firebase/admin";

import { planPrices, type Priced } from "./plan";

export type PriceTarget = Priced & { id: string; name: string; categoryId: string };

/** Productos no archivados, con lo necesario para calcular precios nuevos. */
export async function listPriceTargets(): Promise<PriceTarget[]> {
  const snap = await adminDb()
    .collection("products")
    .select("name", "status", "categoryId", "price", "compareAtPrice", "variants")
    .get();
  return snap.docs
    .filter((d) => d.get("status") !== "archived")
    .map((d) => ({
      id: d.id,
      name: String(d.get("name")),
      categoryId: String(d.get("categoryId")),
      price: Number(d.get("price")),
      compareAtPrice: (d.get("compareAtPrice") as number | null) ?? null,
      variants: d.get("variants") ?? [],
    }))
    .sort((a, b) => a.name.localeCompare(b.name, "es"));
}

/**
 * Aplica el ajuste a cada producto en su propia transacción, solo si su precio sigue siendo el que
 * se mostró en la vista previa. Así un doble clic o un cambio de otra persona no ajusta dos veces.
 */
export async function applyPriceChange(
  expected: { id: string; price: number }[],
  percent: number,
  step: number,
) {
  const db = adminDb();
  let updated = 0;
  for (const item of expected) {
    const ref = db.collection("products").doc(item.id);
    const done = await db.runTransaction(async (tx) => {
      const snap = await tx.get(ref);
      if (!snap.exists || snap.get("price") !== item.price) return false;
      const next = planPrices(
        {
          price: item.price,
          compareAtPrice: (snap.get("compareAtPrice") as number | null) ?? null,
          variants: snap.get("variants") ?? [],
        },
        percent,
        step,
      );
      tx.update(ref, { ...next, updatedAt: FieldValue.serverTimestamp() });
      return true;
    });
    if (done) updated += 1;
  }
  return { updated, skipped: expected.length - updated };
}
