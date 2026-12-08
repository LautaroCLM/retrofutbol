import { PAYMENT_LABELS, type OrderItem, type PaymentMethod } from "@/features/orders/types";
import { formatPrice } from "@/lib/format";

const escapeHtml = (text: string) =>
  text.replace(
    /[&<>"']/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!,
  );

export type NewOrderForOwner = {
  number: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string | null;
  items: Pick<OrderItem, "productName" | "variantLabel" | "quantity" | "lineTotal">[];
  total: number;
  paymentMethod: PaymentMethod;
  shippingName: string;
  shippingPlace: string | null;
  notes: string | null;
  adminUrl: string;
  whatsappUrl: string | null;
};

/** Aviso interno de pedido nuevo: lo justo para prepararlo y contactar al cliente. */
export function newOrderOwnerEmail(o: NewOrderForOwner) {
  const units = o.items.reduce((n, i) => n + i.quantity, 0);
  const subject = `Pedido nuevo ${o.number}: ${formatPrice(o.total)} (${units} ${units === 1 ? "camiseta" : "camisetas"})`;
  const lines = o.items.map(
    (i) => `${i.quantity} × ${i.productName} (${i.variantLabel}) — ${formatPrice(i.lineTotal)}`,
  );
  const delivery = o.shippingPlace ? `${o.shippingName} — ${o.shippingPlace}` : o.shippingName;
  const contact = [o.customerEmail, o.customerPhone].filter(Boolean).join(" · ");

  const text = [
    `Entró el pedido ${o.number}.`,
    "",
    ...lines,
    `Total: ${formatPrice(o.total)}`,
    "",
    `Cliente: ${o.customerName} (${contact})`,
    `Pago: ${PAYMENT_LABELS[o.paymentMethod]}`,
    `Entrega: ${delivery}`,
    ...(o.notes ? [`Nota del cliente: ${o.notes}`] : []),
    "",
    `Ver en el panel: ${o.adminUrl}`,
    ...(o.whatsappUrl ? [`WhatsApp del cliente: ${o.whatsappUrl}`] : []),
  ].join("\n");

  const html = `<p>Entró el pedido <strong>${escapeHtml(o.number)}</strong>.</p>
<ul>${lines.map((l) => `<li>${escapeHtml(l)}</li>`).join("")}</ul>
<p><strong>Total: ${escapeHtml(formatPrice(o.total))}</strong></p>
<p>Cliente: ${escapeHtml(o.customerName)} (${escapeHtml(contact)})<br>
Pago: ${escapeHtml(PAYMENT_LABELS[o.paymentMethod])}<br>
Entrega: ${escapeHtml(delivery)}</p>
${o.notes ? `<p>Nota del cliente: ${escapeHtml(o.notes)}</p>` : ""}
<p><a href="${escapeHtml(o.adminUrl)}">Ver el pedido en el panel</a>${
    o.whatsappUrl ? ` · <a href="${escapeHtml(o.whatsappUrl)}">Escribirle por WhatsApp</a>` : ""
  }</p>`;
  return { subject, text, html };
}
