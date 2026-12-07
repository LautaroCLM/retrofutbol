"use server";

import { z } from "zod";

import { lineSchema, MAX_LINES } from "@/features/orders/schemas";
import { getPublishedProducts } from "@/features/storefront/queries";

import type { CartLineView, CartView } from "./types";

const input = z.array(lineSchema).max(MAX_LINES);

/**
 * Estado real de la bolsa: precios y stock salen de la base, no del navegador.
 * Es solo para mostrar; el pedido se vuelve a calcular entero al finalizar la compra.
 */
export async function getCartView(raw: unknown): Promise<CartView> {
  const parsed = input.safeParse(raw);
  if (!parsed.success) return { lines: [], subtotal: 0 };

  const products = new Map((await getPublishedProducts()).map((p) => [p.id, p]));
  const lines: CartLineView[] = parsed.data.map((item) => {
    const product = products.get(item.productId);
    const size = product?.sizes.find((s) => s.variantId === item.variantId);
    const base = { productId: item.productId, variantId: item.variantId, requested: item.quantity };
    if (!product || !size) {
      return {
        ...base,
        name: "Camiseta no disponible",
        sizeLabel: "",
        unitPrice: 0,
        compareAt: null,
        stock: 0,
        quantity: 0,
        imageUrl: null,
        imageAlt: "",
        state: "unavailable",
      };
    }
    const quantity = Math.min(item.quantity, Math.max(size.stock, 0));
    const cover = product.images[0];
    return {
      ...base,
      name: product.name,
      sizeLabel: size.label,
      unitPrice: size.priceOverride ?? product.price,
      compareAt: product.compareAtPrice,
      stock: size.stock,
      quantity,
      imageUrl: cover?.url ?? null,
      imageAlt: cover?.alt ?? product.name,
      state: size.stock <= 0 ? "sold_out" : quantity < item.quantity ? "reduced" : "ok",
    };
  });
  const subtotal = lines.reduce((sum, l) => sum + l.unitPrice * l.quantity, 0);
  return { lines, subtotal };
}
