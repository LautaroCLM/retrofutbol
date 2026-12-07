import { beforeEach, describe, expect, it } from "vitest";

import { adminDb } from "@/lib/firebase/admin";

import { createOrder } from "./create-order";
import { expirePendingOrders } from "./expire-orders";
import { transitionOrder } from "./transition-order";
import type { CheckoutInput } from "./schemas";

const PROJECT = "demo-integracion";

async function clearFirestore() {
  const host = process.env.FIRESTORE_EMULATOR_HOST;
  await fetch(`http://${host}/emulator/v1/projects/${PROJECT}/databases/(default)/documents`, {
    method: "DELETE",
  });
}

async function seed(stock: number) {
  const db = adminDb();
  await db.doc("settings/store").set({ reservationHours: 24, transferDiscountPercent: 0 });
  await db.doc("sizes/m").set({ label: "M" });
  await db.doc("shippingMethods/retiro").set({
    name: "Retiro",
    kind: "pickup",
    price: 0,
    freeOverAmount: null,
    etaText: null,
    isActive: true,
  });
  await db.doc("products/boca").set({
    name: "Boca 1981",
    status: "published",
    price: 85000,
    images: [],
    totalStock: stock,
    variants: [
      { id: "v-m", sizeId: "m", optionLabel: null, isActive: true, priceOverride: null, stock },
    ],
  });
}

let counter = 0;
async function newOrder(
  quantity = 1,
  paymentMethod: "bank_transfer" | "cash_on_pickup" = "bank_transfer",
) {
  const input: CheckoutInput = {
    requestId: `solicitud-de-prueba-${++counter}-${Date.now()}`,
    items: [{ productId: "boca", variantId: "v-m", quantity }],
    contact: { name: "Cliente", email: "c@prueba.com", phone: "11 5555-1234" },
    shippingMethodId: "retiro",
    address: null,
    paymentMethod,
    notes: "",
  };
  const result = await createOrder(input);
  if (!result.ok) throw new Error(result.error);
  const snap = await adminDb().collection("orders").where("number", "==", result.number).get();
  return snap.docs[0]!.id;
}

const stockOf = async () =>
  (await adminDb().doc("products/boca").get()).get("variants")[0].stock as number;
const statusOf = async (id: string) => (await adminDb().doc(`orders/${id}`).get()).get("status");

beforeEach(clearFirestore);

describe("transitionOrder", () => {
  it("recorre el ciclo de retiro y deja historial y pago manual", async () => {
    await seed(5);
    const id = await newOrder();
    for (const to of ["paid", "preparing", "ready_for_pickup", "delivered"] as const) {
      expect(await transitionOrder({ orderId: id, to, by: "staff-1" })).toMatchObject({ ok: true });
    }
    expect(await statusOf(id)).toBe("delivered");
    expect(await stockOf()).toBe(4); // entregar no devuelve nada
    const history = await adminDb().collection(`orders/${id}/statusHistory`).get();
    expect(history.size).toBe(5); // creación + 4 pasos
    const payments = await adminDb().collection(`orders/${id}/payments`).get();
    expect(payments.size).toBe(1);
  });

  it("rechaza saltear pasos y no cambia nada", async () => {
    await seed(5);
    const id = await newOrder();
    const r = await transitionOrder({ orderId: id, to: "delivered", by: "staff-1" });
    expect(r.ok).toBe(false);
    expect(await statusOf(id)).toBe("pending_payment");
  });

  it("cancelar devuelve el stock con un movimiento y es definitivo", async () => {
    await seed(5);
    const id = await newOrder(2);
    expect(await stockOf()).toBe(3);
    expect(await transitionOrder({ orderId: id, to: "cancelled", by: "staff-1" })).toMatchObject({
      ok: true,
    });
    expect(await stockOf()).toBe(5);
    const moves = await adminDb()
      .collection("inventoryMovements")
      .where("kind", "==", "reservation_release")
      .get();
    expect(moves.size).toBe(1);
    // Un segundo intento (doble clic o panel desactualizado) no devuelve el stock otra vez.
    const again = await transitionOrder({ orderId: id, to: "cancelled", by: "staff-1" });
    expect(again.ok).toBe(false);
    expect(await stockOf()).toBe(5);
  });

  it("dos cancelaciones simultáneas devuelven el stock una sola vez", async () => {
    await seed(5);
    const id = await newOrder(2);
    const results = await Promise.all([
      transitionOrder({ orderId: id, to: "cancelled", by: "a" }),
      transitionOrder({ orderId: id, to: "cancelled", by: "b" }),
    ]);
    expect(results.filter((r) => r.ok)).toHaveLength(1);
    expect(await stockOf()).toBe(5);
  });

  it("al enviar guarda el seguimiento", async () => {
    await seed(5);
    const id = await newOrder();
    await adminDb()
      .doc(`orders/${id}`)
      .update({ status: "preparing", "shippingSnapshot.kind": "shipping" });
    const r = await transitionOrder({
      orderId: id,
      to: "shipped",
      by: "staff-1",
      tracking: { carrier: "Andreani", trackingCode: "ABC123", trackingUrl: null },
    });
    expect(r.ok).toBe(true);
    const doc = await adminDb().doc(`orders/${id}`).get();
    expect(doc.get("trackingCode")).toBe("ABC123");
    expect(doc.get("shippedAt")).toBeTruthy();
  });
});

describe("expirePendingOrders", () => {
  it("cancela solo los vencidos y libera su stock", async () => {
    await seed(5);
    const vencido = await newOrder(2);
    const vigente = await newOrder(1);
    const pagado = await newOrder(1);
    await transitionOrder({ orderId: pagado, to: "paid", by: "staff-1" });
    expect(await stockOf()).toBe(1);

    const past = new Date(Date.now() - 60_000);
    await adminDb().doc(`orders/${vencido}`).update({ expiresAt: past });
    await adminDb().doc(`orders/${pagado}`).update({ expiresAt: past }); // vencido pero ya pagado

    const result = await expirePendingOrders();
    expect(result.expired).toBe(1);
    expect(await statusOf(vencido)).toBe("cancelled");
    expect(await statusOf(vigente)).toBe("pending_payment");
    expect(await statusOf(pagado)).toBe("paid");
    expect(await stockOf()).toBe(3);
    const history = await adminDb().collection(`orders/${vencido}/statusHistory`).get();
    expect(history.docs.some((d) => d.get("changedBy") === "system")).toBe(true);
  });
});
