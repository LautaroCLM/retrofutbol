import "server-only";

import { randomBytes } from "node:crypto";

import { FieldValue, Timestamp } from "firebase-admin/firestore";

import { checkMovement, totalStock } from "@/features/inventory/movements";
import { adminDb } from "@/lib/firebase/admin";

import { priceOrder, type PricingProduct, type Problem } from "./pricing";
import type { CheckoutInput } from "./schemas";

export type CreateOrderResult =
  | {
      ok: true;
      token: string;
      number: string;
      orderId: string;
      /** false si el envío ya estaba procesado (doble clic): no hay que avisar de nuevo. */
      created: boolean;
      total: number | null;
      expiresAtMs: number | null;
    }
  | { ok: false; error: string; problems?: Problem[] };

type Raw = Record<string, unknown>;
const DEFAULT_RESERVATION_HOURS = 24;

/**
 * Única vía para que el público cree un pedido. En UNA transacción: valida stock y precios contra la
 * base (nunca contra lo que mande el navegador), descuenta el stock con su movimiento de libro,
 * numera el pedido y lo guarda. Si dos personas compran la última unidad, solo una transacción gana.
 * `requestId` hace idempotente el envío: un doble clic devuelve el mismo pedido.
 */
export async function createOrder(input: CheckoutInput): Promise<CreateOrderResult> {
  const db = adminDb();
  const requestRef = db.collection("orderRequests").doc(input.requestId);
  const productIds = [...new Set(input.items.map((i) => i.productId))];

  return db.runTransaction(async (tx): Promise<CreateOrderResult> => {
    const requestSnap = await tx.get(requestRef);
    if (requestSnap.exists) {
      return {
        ok: true,
        token: String(requestSnap.get("token")),
        number: String(requestSnap.get("number")),
        orderId: String(requestSnap.get("orderId")),
        created: false,
        total: null,
        expiresAtMs: null,
      };
    }

    const shippingRef = db.collection("shippingMethods").doc(input.shippingMethodId);
    const counterRef = db.collection("counters").doc("orders");
    const snaps = await tx.getAll(
      db.collection("settings").doc("store"),
      shippingRef,
      counterRef,
      ...productIds.map((id) => db.collection("products").doc(id)),
    );
    const [settingsSnap, shippingSnap, counterSnap] = [snaps[0]!, snaps[1]!, snaps[2]!];
    const productSnaps = snaps.slice(3);

    if (!shippingSnap.exists || shippingSnap.get("isActive") !== true) {
      return { ok: false, error: "Ese método de entrega ya no está disponible. Elegí otro." };
    }
    const shipping = {
      kind: shippingSnap.get("kind") as "shipping" | "pickup",
      price: Number(shippingSnap.get("price") ?? 0),
      freeOverAmount: (shippingSnap.get("freeOverAmount") as number | null) ?? null,
    };
    if (shipping.kind === "shipping" && !input.address) {
      return { ok: false, error: "Falta la dirección de entrega." };
    }

    const sizeIds = new Set<string>();
    for (const snap of productSnaps) {
      for (const v of (snap.get("variants") ?? []) as Raw[]) sizeIds.add(String(v.sizeId));
    }
    const sizeSnaps = sizeIds.size
      ? await tx.getAll(...[...sizeIds].map((id) => db.collection("sizes").doc(id)))
      : [];
    const sizeLabel = new Map(sizeSnaps.map((s) => [s.id, String(s.get("label") ?? s.id)]));

    const products = new Map<string, PricingProduct>();
    for (const snap of productSnaps) {
      if (!snap.exists) continue;
      const images = ((snap.get("images") ?? []) as Raw[]).sort(
        (a, b) => Number(a.sortOrder) - Number(b.sortOrder),
      );
      products.set(snap.id, {
        id: snap.id,
        name: String(snap.get("name")),
        status: String(snap.get("status")),
        price: Number(snap.get("price")),
        coverPath: images[0] ? String(images[0].storagePath) : null,
        variants: ((snap.get("variants") ?? []) as Raw[]).map((v) => ({
          id: String(v.id),
          isActive: v.isActive === true,
          priceOverride: typeof v.priceOverride === "number" ? v.priceOverride : null,
          stock: Number(v.stock ?? 0),
          label: [sizeLabel.get(String(v.sizeId)), v.optionLabel].filter(Boolean).join(" · "),
        })),
      });
    }

    const priced = priceOrder({
      lines: input.items,
      products,
      shipping,
      paymentMethod: input.paymentMethod,
      transferDiscountPercent: Number(settingsSnap.get("transferDiscountPercent") ?? 0),
    });
    if (!priced.ok) {
      if ("problems" in priced) {
        return {
          ok: false,
          error: "Cambió la disponibilidad de algunas camisetas.",
          problems: priced.problems,
        };
      }
      return { ok: false, error: priced.error };
    }

    // ---- Escrituras (todas las lecturas ya terminaron) ----
    const orderRef = db.collection("orders").doc();
    const sequence = Number(counterSnap.get("next") ?? 1);
    const number = `TRF-${String(sequence).padStart(6, "0")}`;
    const token = randomBytes(24).toString("base64url");
    const hours = Number(settingsSnap.get("reservationHours") ?? DEFAULT_RESERVATION_HOURS);
    const expiresAt = Timestamp.fromMillis(Date.now() + hours * 3_600_000);

    for (const productId of productIds) {
      const snap = productSnaps.find((s) => s.id === productId)!;
      const variants = (
        (snap.get("variants") ?? []) as (Raw & { id: string; stock: number; isActive: boolean })[]
      ).map((v) => ({ ...v }));
      for (const item of priced.items.filter((i) => i.productId === productId)) {
        const variant = variants.find((v) => v.id === item.variantId)!;
        const check = checkMovement("sale_reservation", -item.quantity, variant.stock, null);
        if (!check.ok) return { ok: false, error: check.message };
        variant.stock = check.stockAfter;
        tx.create(db.collection("inventoryMovements").doc(), {
          productId,
          variantId: item.variantId,
          kind: "sale_reservation",
          quantity: -item.quantity,
          stockAfter: check.stockAfter,
          orderId: orderRef.id,
          note: number,
          createdBy: "checkout",
          createdAt: FieldValue.serverTimestamp(),
        });
      }
      tx.update(snap.ref, {
        variants,
        totalStock: totalStock(variants as { stock: number; isActive: boolean }[]),
        updatedAt: FieldValue.serverTimestamp(),
      });
    }

    const { contact } = input;
    tx.set(
      db.collection("customers").doc(contact.email),
      {
        email: contact.email,
        fullName: contact.name,
        phone: contact.phone,
        updatedAt: FieldValue.serverTimestamp(),
      },
      { merge: true },
    );
    tx.set(counterRef, { next: sequence + 1 });
    tx.create(orderRef, {
      number,
      accessToken: token,
      customerId: contact.email,
      contactName: contact.name,
      contactEmail: contact.email,
      contactPhone: contact.phone,
      status: "pending_payment",
      paymentMethod: input.paymentMethod,
      shippingMethodId: shippingSnap.id,
      shippingSnapshot: {
        name: String(shippingSnap.get("name")),
        kind: shipping.kind,
        etaText: (shippingSnap.get("etaText") as string | null) ?? null,
      },
      shippingAddress: shipping.kind === "shipping" ? input.address : null,
      items: priced.items,
      subtotal: priced.subtotal,
      discountTotal: priced.discountTotal,
      shippingTotal: priced.shippingTotal,
      total: priced.total,
      customerNotes: input.notes || null,
      internalNotes: null,
      carrier: null,
      trackingCode: null,
      trackingUrl: null,
      expiresAt,
      paidAt: null,
      shippedAt: null,
      deliveredAt: null,
      cancelledAt: null,
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
    });
    tx.create(orderRef.collection("statusHistory").doc(), {
      fromStatus: null,
      toStatus: "pending_payment",
      note: "Pedido creado",
      changedBy: "checkout",
      createdAt: FieldValue.serverTimestamp(),
    });
    tx.create(requestRef, {
      token,
      number,
      orderId: orderRef.id,
      createdAt: FieldValue.serverTimestamp(),
    });
    return {
      ok: true,
      token,
      number,
      orderId: orderRef.id,
      created: true,
      total: priced.total,
      expiresAtMs: expiresAt.toMillis(),
    };
  });
}
