import { formatPrice } from "@/lib/format";

import { PAYMENT_LABELS, type PaymentMethod } from "@/features/orders/types";

const escapeHtml = (text: string) =>
  text.replace(
    /[&<>"']/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!,
  );

export type OrderReceived = {
  name: string;
  number: string;
  total: number;
  paymentMethod: PaymentMethod;
  link: string;
  expiresAtMs: number | null;
};

const when = (ms: number) =>
  new Intl.DateTimeFormat("es-AR", {
    dateStyle: "full",
    timeStyle: "short",
    hourCycle: "h23",
    timeZone: "America/Argentina/Buenos_Aires",
  }).format(ms);

/** Email de "pedido recibido". No incluye datos bancarios: están en el link, solo para quien tiene el pedido. */
export function orderReceivedEmail(o: OrderReceived) {
  const deadline = o.expiresAtMs
    ? ` Reservamos tus camisetas hasta el ${when(o.expiresAtMs)} hs.`
    : "";
  const next =
    o.paymentMethod === "bank_transfer"
      ? `Para pagar, entrá al link de tu pedido: ahí están los datos para transferir.${deadline}`
      : `Pagás en efectivo cuando retirás.${deadline}`;
  const subject = `Recibimos tu pedido ${o.number}`;
  const text = [
    `Hola ${o.name}, ¡gracias por tu compra en Todo Retro Fútbol!`,
    "",
    `Pedido: ${o.number}`,
    `Total: ${formatPrice(o.total)} (${PAYMENT_LABELS[o.paymentMethod]})`,
    "",
    next,
    "",
    `Seguí tu pedido acá: ${o.link}`,
    "Guardá este email: el link es la única forma de ver tu pedido.",
  ].join("\n");
  const html = `<div style="font-family:Arial,sans-serif;max-width:520px;margin:0 auto;color:#0f0f0f">
<h1 style="font-size:22px">¡Gracias por tu compra, ${escapeHtml(o.name)}!</h1>
<p>Recibimos tu pedido <strong>${escapeHtml(o.number)}</strong> por <strong>${escapeHtml(formatPrice(o.total))}</strong> (${escapeHtml(PAYMENT_LABELS[o.paymentMethod])}).</p>
<p>${escapeHtml(next)}</p>
<p><a href="${escapeHtml(o.link)}" style="display:inline-block;background:#2b5f86;color:#fff;padding:12px 20px;border-radius:4px;text-decoration:none;font-weight:bold">Ver mi pedido</a></p>
<p style="font-size:13px;color:#5e5a51">Guardá este email: el link es la única forma de ver tu pedido.</p>
</div>`;
  return { subject, html, text };
}
