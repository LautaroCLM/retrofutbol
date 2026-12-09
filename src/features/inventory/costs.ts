import "server-only";

import { adminDb } from "@/lib/firebase/admin";

/**
 * Costo de compra por camiseta. Vive en `productCosts`, aparte del producto: las camisetas
 * publicadas se pueden leer desde el navegador y el costo no tiene que llegar nunca a la tienda.
 * Las reglas de Firestore no abren esta colección; solo la lee el servidor.
 */
const costs = () => adminDb().collection("productCosts");

export async function getProductCost(productId: string): Promise<number | null> {
  const doc = await costs().doc(productId).get();
  const cost = doc.get("cost");
  return typeof cost === "number" ? cost : null;
}

export async function getAllCosts(): Promise<Map<string, number>> {
  const snap = await costs().select("cost").get();
  return new Map(
    snap.docs.flatMap((d) => {
      const cost = d.get("cost");
      return typeof cost === "number" ? [[d.id, cost] as const] : [];
    }),
  );
}
