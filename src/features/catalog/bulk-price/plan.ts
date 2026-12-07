export const ROUNDING = [1, 100, 500, 1000] as const;

export type Priced = {
  price: number;
  compareAtPrice: number | null;
  variants: { id: string; priceOverride: number | null; isActive: boolean }[];
};

/** Aplica el porcentaje y redondea al múltiplo elegido, sin bajar nunca de ese múltiplo. */
export function adjustAmount(value: number, percent: number, step: number): number {
  const raw = value * (1 + percent / 100);
  return Math.max(step, Math.round(raw / step) * step);
}

/**
 * Precios nuevos de un producto: el precio, los precios por talle y el precio anterior (para que la
 * oferta conserve su proporción). Si al redondear el anterior deja de ser mayor, se quita la oferta.
 */
export function planPrices(product: Priced, percent: number, step: number) {
  const price = adjustAmount(product.price, percent, step);
  const compare =
    product.compareAtPrice === null ? null : adjustAmount(product.compareAtPrice, percent, step);
  const variants = product.variants.map((v) => ({
    ...v,
    priceOverride: v.priceOverride === null ? null : adjustAmount(v.priceOverride, percent, step),
  }));
  const active = variants.filter((v) => v.isActive).map((v) => v.priceOverride ?? price);
  return {
    price,
    compareAtPrice: compare !== null && compare > price ? compare : null,
    variants,
    minPrice: active.length ? Math.min(...active) : price,
  };
}

/** Porcentaje válido (−90 a 500, distinto de cero), con coma o punto. */
export function parsePercent(text: string): number | null {
  const clean = text.trim().replace(",", ".").replace("%", "");
  if (!/^-?\d{1,3}(\.\d{1,2})?$/.test(clean)) return null;
  const n = Number(clean);
  return n !== 0 && n >= -90 && n <= 500 ? n : null;
}
