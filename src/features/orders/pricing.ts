import type { OrderItem, PaymentMethod, ShippingKind } from "./types";

/** Cálculo del pedido. Puro: los precios salen SIEMPRE de la base, jamás de lo que mande el navegador. */

export type RequestedLine = { productId: string; variantId: string; quantity: number };

export type PricingProduct = {
  id: string;
  name: string;
  status: string;
  price: number;
  coverPath: string | null;
  variants: {
    id: string;
    isActive: boolean;
    priceOverride: number | null;
    stock: number;
    label: string;
  }[];
};

export type PricingShipping = {
  kind: ShippingKind;
  price: number;
  freeOverAmount: number | null;
};

export type Problem = {
  variantId: string;
  reason: "unavailable" | "out_of_stock";
  available: number;
};

export type PricingResult =
  | {
      ok: true;
      items: OrderItem[];
      subtotal: number;
      discountTotal: number;
      shippingTotal: number;
      total: number;
    }
  | { ok: false; problems: Problem[] }
  | { ok: false; error: string };

const cents = (n: number) => Math.round(n * 100) / 100;

/** Totales a partir del subtotal. Lo usan el servidor (para cobrar) y el checkout (para mostrar). */
export function computeTotals(
  subtotal: number,
  shipping: PricingShipping,
  paymentMethod: PaymentMethod,
  transferDiscountPercent: number,
) {
  const discountTotal =
    paymentMethod === "bank_transfer" ? cents((subtotal * transferDiscountPercent) / 100) : 0;
  const free = shipping.freeOverAmount !== null && subtotal >= shipping.freeOverAmount;
  const shippingTotal = shipping.kind === "pickup" || free ? 0 : shipping.price;
  return {
    subtotal,
    discountTotal,
    shippingTotal,
    total: cents(subtotal - discountTotal + shippingTotal),
  };
}

export function priceOrder(input: {
  lines: RequestedLine[];
  products: Map<string, PricingProduct>;
  shipping: PricingShipping;
  paymentMethod: PaymentMethod;
  transferDiscountPercent: number;
}): PricingResult {
  if (input.paymentMethod === "cash_on_pickup" && input.shipping.kind !== "pickup") {
    return { ok: false, error: "El efectivo solo se acepta al retirar en persona." };
  }

  // Un mismo talle repetido se suma: el stock se valida sobre el total pedido.
  const merged = new Map<string, RequestedLine>();
  for (const line of input.lines) {
    const prev = merged.get(line.variantId);
    merged.set(line.variantId, {
      ...line,
      quantity: (prev?.quantity ?? 0) + line.quantity,
    });
  }

  const problems: Problem[] = [];
  const items: OrderItem[] = [];
  for (const line of merged.values()) {
    const product = input.products.get(line.productId);
    const variant = product?.variants.find((v) => v.id === line.variantId);
    if (!product || product.status !== "published" || !variant || !variant.isActive) {
      problems.push({ variantId: line.variantId, reason: "unavailable", available: 0 });
      continue;
    }
    if (variant.stock < line.quantity) {
      problems.push({
        variantId: line.variantId,
        reason: "out_of_stock",
        available: variant.stock,
      });
      continue;
    }
    const unitPrice = variant.priceOverride ?? product.price;
    items.push({
      variantId: variant.id,
      productId: product.id,
      productName: product.name,
      variantLabel: variant.label,
      unitPrice,
      quantity: line.quantity,
      lineTotal: cents(unitPrice * line.quantity),
      imagePath: product.coverPath,
    });
  }
  if (problems.length) return { ok: false, problems };
  if (items.length === 0) return { ok: false, error: "La bolsa está vacía." };

  return {
    ok: true,
    items,
    ...computeTotals(
      cents(items.reduce((sum, i) => sum + i.lineTotal, 0)),
      input.shipping,
      input.paymentMethod,
      input.transferDiscountPercent,
    ),
  };
}
