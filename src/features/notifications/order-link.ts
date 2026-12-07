const escapeHtml = (text: string) =>
  text.replace(
    /[&<>"']/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!,
  );

type Input = { name: string; number: string; link: string };

/** Reenvío del link privado del pedido a quien lo pidió con su número y email. */
export function orderLinkEmail({ name, number, link }: Input) {
  const subject = `Tu pedido ${number}`;
  const text = [
    `Hola ${name},`,
    "",
    `Pediste el link de tu pedido ${number}. Acá está: ${link}`,
    "",
    "Si no fuiste vos, ignorá este mensaje: nadie puede ver tu pedido sin este link.",
  ].join("\n");
  const html = `<div style="font-family:Arial,sans-serif;max-width:520px;margin:0 auto;color:#0f0f0f">
<p>Hola ${escapeHtml(name)},</p>
<p>Pediste el link de tu pedido <strong>${escapeHtml(number)}</strong>.</p>
<p><a href="${escapeHtml(link)}" style="display:inline-block;background:#2b5f86;color:#fff;padding:12px 20px;border-radius:4px;text-decoration:none;font-weight:bold">Ver mi pedido</a></p>
<p style="font-size:13px;color:#5e5a51">Si no fuiste vos, ignorá este mensaje: nadie puede ver tu pedido sin este link.</p>
</div>`;
  return { subject, text, html };
}
