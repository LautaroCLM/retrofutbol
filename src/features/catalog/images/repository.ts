import "server-only";

import { FieldValue } from "firebase-admin/firestore";

import { adminDb } from "@/lib/firebase/admin";

import type { ProductInput } from "../schemas/product";

export type ProductImage = ProductInput["images"][number];

/**
 * Cambia la lista de fotos dentro de una transacción: dos subidas o borrados simultáneos no se pisan.
 * `change` recibe las fotos actuales y devuelve las nuevas; si devuelve null no se escribe nada.
 */
export async function mutateImages(
  productId: string,
  change: (current: ProductImage[]) => ProductImage[] | null,
): Promise<ProductImage[] | null> {
  const ref = adminDb().collection("products").doc(productId);
  return adminDb().runTransaction(async (tx) => {
    const snap = await tx.get(ref);
    if (!snap.exists) return null;
    const next = change((snap.get("images") ?? []) as ProductImage[]);
    if (!next) return null;
    tx.update(ref, { images: next, updatedAt: FieldValue.serverTimestamp() });
    return next;
  });
}
