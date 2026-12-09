"use server";

import { after } from "next/server";
import { revalidatePath, updateTag } from "next/cache";

import { requireStaff } from "@/features/auth/staff";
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
