/**
 * Número de WhatsApp de un cliente. El teléfono se guardó como lo escribió: se arma el formato
 * internacional argentino de celular (54 9 + área + número). Si no se puede, devuelve null.
 */
function whatsappNumber(phone: string): string | null {
  let digits = phone.replace(/\D/g, "");
  if (digits.startsWith("00")) digits = digits.slice(2);
  if (digits.startsWith("54")) {
    digits = digits.slice(2);
    if (digits.startsWith("9")) digits = digits.slice(1);
  }
  digits = digits.replace(/^0/, "");
  if (digits.length < 10 || digits.length > 11) return null;
  return `549${digits}`;
}

/** Link de WhatsApp al cliente por su pedido, o null si el teléfono no sirve. */
export function customerWhatsappUrl(phone: string, orderNumber: string): string | null {
  const number = whatsappNumber(phone);
  if (!number) return null;
  const text = `Hola! Te escribimos de Todo Retro Fútbol por tu pedido ${orderNumber}.`;
  return `https://wa.me/${number}?text=${encodeURIComponent(text)}`;
}

/** Mensaje para pedirle la opinión a quien ya recibió su pedido, con el link a su pedido. */
export function reviewRequestWhatsappUrl(
  phone: string,
  contactName: string,
  orderLink: string,
): string | null {
  const number = whatsappNumber(phone);
  if (!number) return null;
  const first = contactName.trim().split(/\s+/)[0] ?? "";
  const text = `¡Hola${first ? ` ${first}` : ""}! Gracias por tu compra en Todo Retro Fútbol. ¿Nos contás qué te pareció tu camiseta? Te lleva un minuto y ayuda a otros hinchas a elegir: ${orderLink}`;
  return `https://wa.me/${number}?text=${encodeURIComponent(text)}`;
}
