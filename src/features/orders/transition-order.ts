import "server-only";

import { FieldValue } from "firebase-admin/firestore";

import { checkMovement, totalStock } from "@/features/inventory/movements";
import { adminDb } from "@/lib/firebase/admin";

import { canTransition, releasesStock } from "./transitions";
import type { OrderItem, OrderStatus, PaymentMethod, ShippingKind } from "./types";

export type Tracking = {
  carrier: string | null;
  trackingCode: string | null;
  trackingUrl: string | null;
};

type Input = {
  orderId: string;
  to: OrderStatus;
  /** uid del staff, o «system» para el vencimiento automático. */
  by: string;
  note?: string | null;
  tracking?: Tracking;
};

export type TransitionResult =
  | {
      ok: true;
      from: OrderStatus;
      orderNumber: string;
      contact: { email: string; name: string; token: string };
    }
  | { ok: false; error: string };

type Variant = { id: string; stock: number; isActive: boolean };

/** Fecha que se completa al entrar a cada estado. */
const DATE_FIELD: Partial<Record<OrderStatus, string>> = {
  paid: "paidAt",
  shipped: "shippedAt",
  ready_for_pickup: "readyAt",
  delivered: "deliveredAt",
  cancelled: "cancelledAt",
};

/**
 * Única vía para cambiar el estado de un pedido. En UNA transacción: valida que el paso sea válido
 * desde el estado ACTUAL (si el panel estaba desactualizado, falla en vez de pisar), registra el
 * historial y, al cancelar, devuelve el stock reservado con un movimiento por cada talle.
 */
export async function transitionOrder(input: Input): Promise<TransitionResult> {
  const db = adminDb();
  const orderRef = db.collection("orders").doc(input.orderId);

  return db.runTransaction(async (tx): Promise<TransitionResult> => {
    const orderSnap = await tx.get(orderRef);
    if (!orderSnap.exists) return { ok: false, error: "El pedido no existe." };

    const from = orderSnap.get("status") as OrderStatus;
    const ctx = {
      paymentMethod: orderSnap.get("paymentMethod") as PaymentMethod,
      shippingKind: orderSnap.get("shippingSnapshot.kind") as ShippingKind,
    };
    if (!canTransition(from, input.to, ctx)) {
      return {
        ok: false,
        error: "El pedido cambió de estado. Recargá la página para ver el actual.",
      };
    }

    const number = String(orderSnap.get("number"));
    const items = (orderSnap.get("items") ?? []) as OrderItem[];
    const releases = releasesStock(from, input.to);

    const productIds = [...new Set(items.map((i) => i.productId))];
    const productSnaps =
      releases && productIds.length
        ? await tx.getAll(...productIds.map((id) => db.collection("products").doc(id)))
        : [];

    // ---- Escrituras ----
    for (const snap of productSnaps) {
      if (!snap.exists) continue; // producto borrado: no hay dónde devolver el stock
      const variants = ((snap.get("variants") ?? []) as Variant[]).map((v) => ({ ...v }));
      for (const item of items.filter((i) => i.productId === snap.id)) {
        const variant = variants.find((v) => v.id === item.variantId);
        if (!variant) continue;
        const check = checkMovement("reservation_release", item.quantity, variant.stock, null);
        if (!check.ok) return { ok: false, error: check.message };
        variant.stock = check.stockAfter;
        tx.create(db.collection("inventoryMovements").doc(), {
          productId: snap.id,
          variantId: item.variantId,
          kind: "reservation_release",
          quantity: item.quantity,
          stockAfter: check.stockAfter,
          orderId: input.orderId,
          note: number,
          createdBy: input.by,
          createdAt: FieldValue.serverTimestamp(),
        });
      }
      tx.update(snap.ref, {
        variants,
        totalStock: totalStock(variants),
        updatedAt: FieldValue.serverTimestamp(),
      });
    }

    const patch: Record<string, unknown> = {
      status: input.to,
      updatedAt: FieldValue.serverTimestamp(),
    };
    const dateField = DATE_FIELD[input.to];
    if (dateField) patch[dateField] = FieldValue.serverTimestamp();
    // En efectivo el cobro ocurre al entregar.
    if (input.to === "delivered" && ctx.paymentMethod === "cash_on_pickup") {
      patch.paidAt = FieldValue.serverTimestamp();
    }
    if (input.to === "shipped" && input.tracking) Object.assign(patch, input.tracking);
    tx.update(orderRef, patch);

    tx.create(orderRef.collection("statusHistory").doc(), {
      fromStatus: from,
      toStatus: input.to,
      note: input.note?.trim() || null,
      changedBy: input.by,
      createdAt: FieldValue.serverTimestamp(),
    });

    if (input.to === "paid") {
      tx.create(orderRef.collection("payments").doc(), {
        provider: "manual",
        method: ctx.paymentMethod,
        status: "approved",
        amount: Number(orderSnap.get("total")),
        providerPaymentId: null,
        confirmedBy: input.by,
        createdAt: FieldValue.serverTimestamp(),
      });
    }
    return {
      ok: true,
      from,
      orderNumber: number,
      contact: {
        email: String(orderSnap.get("contactEmail")),
        name: String(orderSnap.get("contactName")),
        token: String(orderSnap.get("accessToken")),
      },
    };
  });
}
