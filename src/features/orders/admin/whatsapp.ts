/**
 * Link de WhatsApp al cliente. El teléfono se guardó como lo escribió: se arma el formato
 * internacional argentino de celular (54 9 + área + número). Si no se puede, devuelve null.
 */
export function customerWhatsappUrl(phone: string, orderNumber: string): string | null {
  let digits = phone.replace(/\D/g, "");
  if (digits.startsWith("00")) digits = digits.slice(2);
  if (digits.startsWith("54")) {
    digits = digits.slice(2);
    if (digits.startsWith("9")) digits = digits.slice(1);
  }
  digits = digits.replace(/^0/, "");
  if (digits.length < 10 || digits.length > 11) return null;
  const text = `Hola! Te escribimos de Todo Retro Fútbol por tu pedido ${orderNumber}.`;
  return `https://wa.me/549${digits}?text=${encodeURIComponent(text)}`;
}
