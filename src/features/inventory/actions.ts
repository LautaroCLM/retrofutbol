"use server";

import { revalidatePath } from "next/cache";

import { requireStaff } from "@/features/auth/staff";
import { adminDb } from "@/lib/firebase/admin";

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
