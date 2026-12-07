import { MAX_LINE_QUANTITY, MAX_LINES } from "@/features/orders/schemas";

/** La bolsa solo guarda QUÉ y CUÁNTO. Precios y stock se piden siempre al servidor. */
export type CartItem = { productId: string; variantId: string; quantity: number };

const clamp = (n: number) => Math.min(MAX_LINE_QUANTITY, Math.max(1, Math.floor(n)));

export function addItem(items: CartItem[], item: CartItem): CartItem[] {
  const existing = items.find((i) => i.variantId === item.variantId);
  if (existing) {
    return items.map((i) =>
      i.variantId === item.variantId ? { ...i, quantity: clamp(i.quantity + item.quantity) } : i,
    );
  }
  if (items.length >= MAX_LINES) return items;
  return [...items, { ...item, quantity: clamp(item.quantity) }];
}

export function setQuantity(items: CartItem[], variantId: string, quantity: number): CartItem[] {
  if (quantity <= 0) return removeItem(items, variantId);
  return items.map((i) => (i.variantId === variantId ? { ...i, quantity: clamp(quantity) } : i));
}

export function removeItem(items: CartItem[], variantId: string): CartItem[] {
  return items.filter((i) => i.variantId !== variantId);
}

export const totalQuantity = (items: CartItem[]) => items.reduce((n, i) => n + i.quantity, 0);

/** Lee lo guardado en el navegador. Es entrada no confiable: lo que no encaja se descarta. */
export function parseCart(raw: string | null): CartItem[] {
  if (!raw) return [];
  try {
    const data: unknown = JSON.parse(raw);
    if (!Array.isArray(data)) return [];
    const items: CartItem[] = [];
    for (const entry of data.slice(0, MAX_LINES)) {
      const e = entry as Partial<CartItem> | null;
      if (
        e &&
        typeof e.productId === "string" &&
        typeof e.variantId === "string" &&
        typeof e.quantity === "number" &&
        Number.isFinite(e.quantity) &&
        e.productId.length <= 160 &&
        e.variantId.length <= 160 &&
        !items.some((i) => i.variantId === e.variantId)
      ) {
        items.push({ productId: e.productId, variantId: e.variantId, quantity: clamp(e.quantity) });
      }
    }
    return items;
  } catch {
    return [];
  }
}
