import { beforeEach, describe, expect, it } from "vitest";

import { adminDb } from "@/lib/firebase/admin";

import { createOrder } from "./create-order";
import type { CheckoutInput } from "./schemas";

const PROJECT = "demo-integracion";

async function clearFirestore() {
  const host = process.env.FIRESTORE_EMULATOR_HOST;
  await fetch(`http://${host}/emulator/v1/projects/${PROJECT}/databases/(default)/documents`, {
    method: "DELETE",
  });
}

async function seed(stock: number, status = "published") {
  const db = adminDb();
  await db.doc("settings/store").set({ reservationHours: 24, transferDiscountPercent: 10 });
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
    status,
    price: 85000,
    images: [],
    totalStock: stock,
    variants: [
      { id: "v-m", sizeId: "m", optionLabel: null, isActive: true, priceOverride: null, stock },
    ],
  });
}

let counter = 0;
const input = (over: Partial<CheckoutInput> = {}, quantity = 1): CheckoutInput => ({
  requestId: `solicitud-de-prueba-${++counter}-${Date.now()}`,
  items: [{ productId: "boca", variantId: "v-m", quantity }],
  contact: { name: "Cliente", email: "c@prueba.com", phone: "11 5555-1234" },
  shippingMethodId: "retiro",
  address: null,
  paymentMethod: "bank_transfer",
  notes: "",
  ...over,
});

const stockOf = async () =>
  (await adminDb().doc("products/boca").get()).get("variants")[0].stock as number;
const count = async (col: string) => (await adminDb().collection(col).get()).size;

beforeEach(clearFirestore);

describe("createOrder", () => {
  it("compra de la última unidad: de dos compradores simultáneos, solo uno la lleva", async () => {
    await seed(1);
    const results = await Promise.all([createOrder(input()), createOrder(input())]);
    expect(results.filter((r) => r.ok)).toHaveLength(1);
    expect(results.filter((r) => !r.ok)).toHaveLength(1);
    expect(await stockOf()).toBe(0);
    expect(await count("orders")).toBe(1);
    expect(await count("inventoryMovements")).toBe(1);
  });

  it("nunca vende más que el stock aunque compren muchos a la vez", async () => {
    await seed(3);
    const results = await Promise.all(Array.from({ length: 10 }, () => createOrder(input())));
    expect(results.filter((r) => r.ok)).toHaveLength(3);
    expect(await stockOf()).toBe(0);
    expect(await count("orders")).toBe(3);
  });

  it("un reenvío con el mismo requestId no duplica el pedido ni el descuento de stock", async () => {
    await seed(5);
    const same = input();
    const [a, b] = await Promise.all([createOrder(same), createOrder(same)]);
    expect(a).toMatchObject({ ok: true });
    expect(b).toMatchObject({ ok: true });
    expect(await stockOf()).toBe(4);
    expect(await count("orders")).toBe(1);
  });

  it("los números de pedido son consecutivos y sin repetir", async () => {
    await seed(5);
    const results = await Promise.all(Array.from({ length: 4 }, () => createOrder(input())));
    const numbers = results.map((r) => (r.ok ? r.number : "")).sort();
    expect(numbers).toEqual(["TRF-000001", "TRF-000002", "TRF-000003", "TRF-000004"]);
  });

  it("calcula el total desde la base: 10% de descuento por transferencia", async () => {
    await seed(5);
    const result = await createOrder(input({}, 2));
    expect(result.ok).toBe(true);
    const order = (await adminDb().collection("orders").get()).docs[0]!;
    expect(order.get("subtotal")).toBe(170000);
    expect(order.get("discountTotal")).toBe(17000);
    expect(order.get("total")).toBe(153000);
  });

  it("no vende productos que no están publicados", async () => {
    await seed(5, "draft");
    const result = await createOrder(input());
    expect(result.ok).toBe(false);
    expect(await stockOf()).toBe(5);
    expect(await count("orders")).toBe(0);
  });

  it("rechaza un método de entrega desactivado", async () => {
    await seed(5);
    await adminDb().doc("shippingMethods/retiro").update({ isActive: false });
    expect((await createOrder(input())).ok).toBe(false);
    expect(await stockOf()).toBe(5);
  });
});
