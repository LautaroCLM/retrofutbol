const escapeHtml = (text: string) =>
  text.replace(
    /[&<>"']/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!,
  );

type Input = { name: string; orderNumber: string; code: string };

/** Constancia del botón de arrepentimiento: el cliente la guarda como comprobante del trámite. */
export function withdrawalReceivedEmail({ name, orderNumber, code }: Input) {
  const subject = `Recibimos tu solicitud de arrepentimiento ${code}`;
  const text = [
    `Hola ${name},`,
    "",
    `Recibimos tu solicitud de arrepentimiento por el pedido ${orderNumber}.`,
    `Tu código de trámite es ${code}. Guardalo: te lo vamos a pedir si necesitás consultar.`,
    "",
    "Nos vamos a poner en contacto con vos para coordinar los pasos.",
    "",
    "Todo Retro Fútbol",
  ].join("\n");
  const html = `<p>Hola ${escapeHtml(name)},</p>
<p>Recibimos tu solicitud de arrepentimiento por el pedido <strong>${escapeHtml(orderNumber)}</strong>.</p>
<p>Tu código de trámite es <strong>${escapeHtml(code)}</strong>. Guardalo: te lo vamos a pedir si necesitás consultar.</p>
<p>Nos vamos a poner en contacto con vos para coordinar los pasos.</p>
<p>Todo Retro Fútbol</p>`;
  return { subject, text, html };
}
