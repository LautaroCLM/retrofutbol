const escapeHtml = (text: string) =>
  text.replace(
    /[&<>"']/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!,
  );

type Input = { productName: string; sizeLabel: string; url: string };

/** Aviso de que volvió el talle que la persona pidió. No promete reserva: el stock es de quien compra primero. */
export function backInStockEmail({ productName, sizeLabel, url }: Input) {
  const subject = `Volvió el talle ${sizeLabel} de ${productName}`;
  const text = [
    "Hola,",
    "",
    `Volvió a entrar el talle ${sizeLabel} de ${productName}, como nos pediste.`,
    "No lo podemos reservar: queda para quien lo compre primero.",
    "",
    url,
    "",
    "Todo Retro Fútbol",
  ].join("\n");
  const html = `<p>Hola,</p>
<p>Volvió a entrar el talle <strong>${escapeHtml(sizeLabel)}</strong> de <strong>${escapeHtml(productName)}</strong>, como nos pediste.</p>
<p>No lo podemos reservar: queda para quien lo compre primero.</p>
<p><a href="${escapeHtml(url)}">Ver la camiseta</a></p>
<p>Todo Retro Fútbol</p>`;
  return { subject, text, html };
}
