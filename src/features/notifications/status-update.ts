const escapeHtml = (text: string) =>
  text.replace(
    /[&<>"']/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!,
  );

/** Estados que se le avisan al cliente. */
export type NotifiableStatus = "paid" | "shipped" | "ready_for_pickup";

type Input = {
  status: NotifiableStatus;
  name: string;
  number: string;
  link: string;
  carrier?: string | null;
  trackingCode?: string | null;
};

const COPY: Record<NotifiableStatus, { subject: string; body: string }> = {
  paid: {
    subject: "Confirmamos el pago de tu pedido",
    body: "Recibimos tu pago. Vamos a preparar tu pedido.",
  },
  shipped: { subject: "Enviamos tu pedido", body: "Tu pedido ya está en camino." },
  ready_for_pickup: {
    subject: "Tu pedido está listo para retirar",
    body: "Ya podés pasar a retirar tu pedido.",
  },
};

export function statusUpdateEmail(o: Input) {
  const { subject, body } = COPY[o.status];
  const tracking =
    o.status === "shipped" && (o.carrier || o.trackingCode)
      ? `Seguimiento: ${[o.carrier, o.trackingCode].filter(Boolean).join(" · ")}`
      : null;
  const text = [`Hola ${o.name},`, "", body, tracking, "", `Pedido ${o.number}: ${o.link}`]
    .filter((line) => line !== null)
    .join("\n");
  const html = `<div style="font-family:Arial,sans-serif;max-width:520px;margin:0 auto;color:#0f0f0f">
<p>Hola ${escapeHtml(o.name)},</p>
<p>${escapeHtml(body)}</p>
${tracking ? `<p>${escapeHtml(tracking)}</p>` : ""}
<p><a href="${escapeHtml(o.link)}" style="display:inline-block;background:#2b5f86;color:#fff;padding:12px 20px;border-radius:4px;text-decoration:none;font-weight:bold">Ver mi pedido ${escapeHtml(o.number)}</a></p>
</div>`;
  return { subject: `${subject} ${o.number}`, text, html };
}
