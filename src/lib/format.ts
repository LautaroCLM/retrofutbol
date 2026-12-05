const ars = new Intl.NumberFormat("es-AR", { maximumFractionDigits: 0 });

/** Precio en pesos con el formato de la tienda: "$ 85.000". Recibe pesos enteros. */
export function formatPrice(pesos: number): string {
  return `$ ${ars.format(pesos)}`;
}

/** Porcentaje de descuento redondeado, o null si no hay oferta válida. */
export function discountPercent(price: number, compareAt?: number | null): number | null {
  if (!compareAt || compareAt <= price || price <= 0) return null;
  return Math.round((1 - price / compareAt) * 100);
}
