import "server-only";

import { customerWhatsappUrl } from "@/features/orders/admin/whatsapp";
import type { OrderItem, PaymentMethod } from "@/features/orders/types";
import { getPublicEnv } from "@/lib/env/public";
import { adminDb } from "@/lib/firebase/admin";

import { newOrderOwnerEmail } from "./new-order-owner";
import { sendEmail } from "./send-email";

/**
 * Avisa al negocio que entró un pedido, al email de contacto de Configuración. Sin ese email o sin
 * Resend no envía nada. Nunca lanza: el pedido ya está creado.
 */
export async function notifyOwnerNewOrder(orderId: string) {
  try {
    const db = adminDb();
    const [order, store] = await Promise.all([
      db.collection("orders").doc(orderId).get(),
      db.collection("settings").doc("store").get(),
    ]);
    const to = (store.get("contactEmail") as string | null) || null;
    if (!order.exists || !to) return;

    const number = String(order.get("number"));
    const phone = (order.get("contactPhone") as string | null) || null;
    const shipping = order.get("shippingSnapshot") as { name: string; kind: string } | null;
    const address = order.get("shippingAddress") as { city?: string; province?: string } | null;
    const email = newOrderOwnerEmail({
      number,
      customerName: String(order.get("contactName")),
      customerEmail: String(order.get("contactEmail")),
      customerPhone: phone,
      items: (order.get("items") ?? []) as OrderItem[],
      total: Number(order.get("total") ?? 0),
      paymentMethod: order.get("paymentMethod") as PaymentMethod,
      shippingName: shipping?.name ?? "—",
      shippingPlace: address ? [address.city, address.province].filter(Boolean).join(", ") : null,
      notes: (order.get("customerNotes") as string | null) || null,
      adminUrl: `${getPublicEnv().NEXT_PUBLIC_SITE_URL}/admin/pedidos/${orderId}`,
      whatsappUrl: phone ? customerWhatsappUrl(phone, number) : null,
    });
    const result = await sendEmail({ to, ...email, idempotencyKey: `order-owner/${number}` });
    if (result === "failed") console.error(`No se pudo avisar al negocio del pedido ${number}.`);
  } catch {
    console.error("No se pudo preparar el aviso de pedido nuevo.");
  }
}
