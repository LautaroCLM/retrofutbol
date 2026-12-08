export type FreeShipping = { threshold: number; methodName: string | null };

type Method = { name: string; kind: string; freeOverAmount: number | null };

/**
 * El envío gratis más fácil de alcanzar entre los métodos a domicilio activos, o null si ninguno lo
 * ofrece. El nombre del método se muestra solo si hay más de un envío a domicilio, para no prometer
 * envío gratis en uno que no lo tiene.
 */
export function pickFreeShipping(methods: Method[]): FreeShipping | null {
  const shipping = methods.filter((m) => m.kind === "shipping");
  const offers = shipping.filter(
    (m): m is Method & { freeOverAmount: number } =>
      typeof m.freeOverAmount === "number" && m.freeOverAmount > 0,
  );
  if (offers.length === 0) return null;
  const best = offers.reduce((a, b) => (b.freeOverAmount < a.freeOverAmount ? b : a));
  return { threshold: best.freeOverAmount, methodName: shipping.length > 1 ? best.name : null };
}

/** Cuánto falta y qué porcentaje del camino ya se hizo (0 a 100). */
export function freeShippingProgress(subtotal: number, threshold: number) {
  const missing = Math.max(0, threshold - subtotal);
  const percent = Math.min(100, Math.max(0, Math.round((subtotal / threshold) * 100)));
  return { missing, percent, reached: missing === 0 };
}
