import "server-only";

import { Timestamp } from "firebase-admin/firestore";

import { adminDb } from "@/lib/firebase/admin";

import { transitionOrder } from "./transition-order";

const BATCH = 100;

/**
 * Cancela los pedidos impagos cuya reserva venció y devuelve su stock. Cada pedido va en su propia
 * transacción: uno que falle no frena a los demás, y uno que el staff ya movió se salta solo.
 */
export async function expirePendingOrders(now = Date.now()) {
  const snap = await adminDb()
    .collection("orders")
    .where("status", "==", "pending_payment")
    .where("expiresAt", "<=", Timestamp.fromMillis(now))
    .limit(BATCH)
    .get();

  let expired = 0;
  for (const doc of snap.docs) {
    const result = await transitionOrder({
      orderId: doc.id,
      to: "cancelled",
      by: "system",
      note: "Venció la reserva sin recibir el pago.",
    });
    if (result.ok) expired += 1;
  }
  return { checked: snap.size, expired };
}
