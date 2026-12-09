"use server";

import { FieldValue } from "firebase-admin/firestore";
import { revalidatePath, updateTag } from "next/cache";
import { after } from "next/server";

import { requireStaff } from "@/features/auth/staff";
import { parseMoney } from "@/features/catalog/products/money";
import { notifyBackInStock } from "@/features/notifications/notify-back-in-stock";
import { CATALOG_TAG } from "@/features/storefront/catalog-tag";
import { adminDb } from "@/lib/firebase/admin";

import { applyStockMovement } from "./apply-stock-movement";
import { delta, differences, parseCountForm } from "./count";
import { normalizeLocation } from "./organize";

export type LocationFormState = { error: string | null; saved: string | null };

/**
 * Guarda dónde está una camiseta en el depósito. Es un dato interno: no cambia nada de la tienda,
 * por eso no toca la fecha de edición ni la caché del catálogo.
 */
export async function saveStockLocation(
  productId: string,
  _prev: LocationFormState,
  formData: FormData,
): Promise<LocationFormState> {
  await requireStaff();
  if (!/^[a-z0-9-]{1,130}$/.test(productId)) return { error: "Producto inválido.", saved: null };
  const location = normalizeLocation(String(formData.get("location") ?? ""));
  try {
    await adminDb().collection("products").doc(productId).update({ stockLocation: location });
  } catch {
    return { error: "No se pudo guardar. Probá de nuevo.", saved: null };
  }
  revalidatePath("/admin/stock");
  return { error: null, saved: location ?? "" };
}

export type CountResultLine = { productId: string; variantId: string; from: number; to: number };
export type CountFormState = {
  done: boolean;
  error: string | null;
  applied: CountResultLine[];
  skipped: (CountResultLine & { message: string })[];
};

/**
 * Corrige el stock con lo contado en el depósito. Cada talle va por la vía única de movimientos
 * (queda en el historial como «Conteo físico») y solo si el sistema sigue teniendo lo que se vio
 * al contar: si hubo una venta en el medio, ese talle se saltea y se avisa.
 */
export async function applyCount(
  _prev: CountFormState,
  formData: FormData,
): Promise<CountFormState> {
  const staff = await requireStaff();
  const lines = differences(parseCountForm(formData));
  if (lines.length === 0)
    return { done: false, error: "No hay diferencias para corregir.", applied: [], skipped: [] };

  const applied: CountFormState["applied"] = [];
  const skipped: CountFormState["skipped"] = [];
  for (const line of lines) {
    const result = await applyStockMovement({
      productId: line.productId,
      variantId: line.variantId,
      kind: "count",
      quantity: delta(line),
      // Sin nota: el tipo «Conteo físico» ya dice el motivo en el historial.
      note: null,
      expectedStock: line.expected,
      createdBy: staff.userId,
    });
    const base = { productId: line.productId, variantId: line.variantId, from: line.expected };
    if (result.ok) applied.push({ ...base, to: result.stockAfter });
    else skipped.push({ ...base, to: line.counted, message: result.message });
  }

  // Si un talle agotado volvió a tener stock, avisa a quienes lo esperaban (después de responder).
  const back = applied.filter((l) => l.from === 0 && l.to > 0);
  if (back.length)
    after(async () => {
      for (const l of back) await notifyBackInStock(l.productId, l.variantId);
    });
  if (applied.length) {
    revalidatePath("/admin/stock");
    updateTag(CATALOG_TAG);
  }
  return { done: true, error: null, applied, skipped };
}

export type CostFormState = { error: string | null; saved: boolean };

/** Guarda el costo de compra (por unidad). Vacío lo borra. Es privado: no toca la tienda. */
export async function saveProductCost(
  productId: string,
  _prev: CostFormState,
  formData: FormData,
): Promise<CostFormState> {
  const staff = await requireStaff();
  if (!/^[a-z0-9-]{1,130}$/.test(productId)) return { error: "Producto inválido.", saved: false };
  const text = String(formData.get("cost") ?? "").trim();
  const cost = text ? parseMoney(text) : null;
  if (text && (cost === null || cost <= 0 || cost > 100_000_000))
    return { error: "Escribí un importe válido, por ejemplo 15.000.", saved: false };
  const db = adminDb();
  const product = await db.collection("products").doc(productId).get();
  if (!product.exists) return { error: "El producto ya no existe.", saved: false };
  const ref = db.collection("productCosts").doc(productId);
  if (cost === null) await ref.delete();
  else await ref.set({ cost, updatedBy: staff.userId, updatedAt: FieldValue.serverTimestamp() });
  revalidatePath(`/admin/productos/${productId}`);
  revalidatePath("/admin/stock/reposicion");
  return { error: null, saved: true };
}
