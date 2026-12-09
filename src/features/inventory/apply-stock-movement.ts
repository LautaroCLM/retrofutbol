import "server-only";

import { FieldValue } from "firebase-admin/firestore";

import { adminDb } from "@/lib/firebase/admin";

import { checkMovement, totalStock, type MovementKind } from "./movements";

type Input = {
  productId: string;
  variantId: string;
  kind: MovementKind;
  quantity: number;
  note?: string | null;
  orderId?: string | null;
  createdBy: string;
  /**
   * Stock que el usuario vio al decidir el movimiento. Si ya no es ese (una venta en el medio),
   * no se aplica: un conteo físico no debe pisar lo que pasó mientras se contaba.
   */
  expectedStock?: number;
};

export type StockResult = { ok: true; stockAfter: number } | { ok: false; message: string };

type StoredVariant = { id: string; stock: number; isActive: boolean };

/**
 * ÚNICA vía para cambiar stock. En una transacción: lee el producto, verifica que no quede negativo,
 * actualiza el talle y su total, y agrega el movimiento al libro (solo inserción).
 */
export async function applyStockMovement(input: Input): Promise<StockResult> {
  const db = adminDb();
  const productRef = db.collection("products").doc(input.productId);
  const movementRef = db.collection("inventoryMovements").doc();

  return db.runTransaction(async (tx): Promise<StockResult> => {
    const snap = await tx.get(productRef);
    if (!snap.exists) return { ok: false, message: "El producto ya no existe." };

    const variants = (snap.get("variants") ?? []) as StoredVariant[];
    const index = variants.findIndex((v) => v.id === input.variantId);
    const variant = variants[index];
    if (!variant) return { ok: false, message: "Ese talle ya no existe." };
    if (input.expectedStock !== undefined && variant.stock !== input.expectedStock) {
      return {
        ok: false,
        message: `Cambió mientras contabas: el sistema tenía ${input.expectedStock} y ahora tiene ${variant.stock}.`,
      };
    }

    const check = checkMovement(input.kind, input.quantity, variant.stock, input.note ?? null);
    if (!check.ok) return check;

    const next = variants.map((v, i) => (i === index ? { ...v, stock: check.stockAfter } : v));
    tx.update(productRef, {
      variants: next,
      totalStock: totalStock(next),
      updatedAt: FieldValue.serverTimestamp(),
    });
    tx.create(movementRef, {
      productId: input.productId,
      variantId: input.variantId,
      kind: input.kind,
      quantity: input.quantity,
      stockAfter: check.stockAfter,
      orderId: input.orderId ?? null,
      note: input.note?.trim() || null,
      createdBy: input.createdBy,
      createdAt: FieldValue.serverTimestamp(),
    });
    return { ok: true, stockAfter: check.stockAfter };
  });
}
