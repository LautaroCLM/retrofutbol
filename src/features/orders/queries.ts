import "server-only";

import { adminDb } from "@/lib/firebase/admin";

import type { OrderItem, OrderStatus, PaymentMethod } from "./types";

export type CheckoutOptions = {
  shippingMethods: {
    id: string;
    name: string;
    kind: "shipping" | "pickup";
    description: string | null;
    price: number;
    freeOverAmount: number | null;
    etaText: string | null;
  }[];
  bankTransferEnabled: boolean;
  transferDiscountPercent: number;
  pickupNote: string | null;
};

/** Lo que el checkout necesita saber de la configuración. Nunca datos bancarios: eso va en la confirmación. */
export async function getCheckoutOptions(): Promise<CheckoutOptions> {
  const db = adminDb();
  const [methods, store, bank] = await Promise.all([
    db.collection("shippingMethods").where("isActive", "==", true).get(),
    db.collection("settings").doc("store").get(),
    db.collection("settings").doc("bankTransfer").get(),
  ]);
  return {
    shippingMethods: methods.docs
      .map((d) => ({
        id: d.id,
        name: String(d.get("name")),
        kind: d.get("kind") as "shipping" | "pickup",
        description: (d.get("description") as string | null) ?? null,
        price: Number(d.get("price") ?? 0),
        freeOverAmount: (d.get("freeOverAmount") as number | null) ?? null,
        etaText: (d.get("etaText") as string | null) ?? null,
        sortOrder: Number(d.get("sortOrder") ?? 0),
      }))
      .sort((a, b) => a.sortOrder - b.sortOrder)
      .map((m) => {
        const rest: Partial<typeof m> = { ...m };
        delete rest.sortOrder;
        return rest as Omit<typeof m, "sortOrder">;
      }),
    bankTransferEnabled: bank.exists,
    transferDiscountPercent: Number(store.get("transferDiscountPercent") ?? 0),
    pickupNote: (store.get("pickupNote") as string | null) ?? null,
  };
}

export type OrderView = {
  id: string;
  number: string;
  status: OrderStatus;
  paymentMethod: PaymentMethod;
  contactName: string;
  contactEmail: string;
  items: OrderItem[];
  subtotal: number;
  discountTotal: number;
  shippingTotal: number;
  total: number;
  shipping: { name: string; kind: "shipping" | "pickup"; etaText: string | null };
  address: Record<string, string> | null;
  expiresAtMs: number | null;
  trackingCode: string | null;
  trackingUrl: string | null;
  carrier: string | null;
};

/** Pedido por su token secreto (192 bits). Quien no tiene el link no puede ver el pedido. */
export async function getOrderByToken(token: string): Promise<OrderView | null> {
  if (!/^[A-Za-z0-9_-]{20,64}$/.test(token)) return null;
  const snap = await adminDb()
    .collection("orders")
    .where("accessToken", "==", token)
    .limit(1)
    .get();
  const doc = snap.docs[0];
  if (!doc) return null;
  const d = doc.data();
  return {
    id: doc.id,
    number: String(d.number),
    status: d.status as OrderStatus,
    paymentMethod: d.paymentMethod as PaymentMethod,
    contactName: String(d.contactName),
    contactEmail: String(d.contactEmail),
    items: d.items as OrderItem[],
    subtotal: Number(d.subtotal),
    discountTotal: Number(d.discountTotal),
    shippingTotal: Number(d.shippingTotal),
    total: Number(d.total),
    shipping: d.shippingSnapshot,
    address: d.shippingAddress ?? null,
    expiresAtMs: d.expiresAt?.toMillis?.() ?? null,
    trackingCode: d.trackingCode ?? null,
    trackingUrl: d.trackingUrl ?? null,
    carrier: d.carrier ?? null,
  };
}

export type BankDetails = {
  holder: string;
  bank: string | null;
  alias: string;
  cbu: string;
  cuit: string | null;
};

export async function getBankDetails(): Promise<BankDetails | null> {
  const doc = await adminDb().collection("settings").doc("bankTransfer").get();
  if (!doc.exists) return null;
  return {
    holder: String(doc.get("holder")),
    bank: (doc.get("bank") as string | null) ?? null,
    alias: String(doc.get("alias")),
    cbu: String(doc.get("cbu")),
    cuit: (doc.get("cuit") as string | null) ?? null,
  };
}

export async function getWhatsapp(): Promise<string | null> {
  const doc = await adminDb().collection("settings").doc("store").get();
  return (doc.get("whatsapp") as string | null) ?? null;
}
