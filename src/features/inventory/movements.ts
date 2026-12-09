/** Reglas puras del libro de inventario. Sin acceso a datos: se prueban sin Firebase. */

export const MOVEMENT_KINDS = [
  "restock",
  "sale_reservation",
  "reservation_release",
  "adjustment",
  "return",
  "count",
] as const;

export type MovementKind = (typeof MOVEMENT_KINDS)[number];

export type MovementCheck = { ok: true; stockAfter: number } | { ok: false; message: string };

/** `quantity` va con signo: positivo suma, negativo resta. */
export function checkMovement(
  kind: MovementKind,
  quantity: number,
  currentStock: number,
  note: string | null,
): MovementCheck {
  if (!Number.isInteger(quantity) || quantity === 0) {
    return { ok: false, message: "La cantidad tiene que ser un número entero distinto de cero." };
  }
  if (kind === "sale_reservation" && quantity > 0) {
    return { ok: false, message: "Una reserva por venta resta stock." };
  }
  if ((kind === "restock" || kind === "reservation_release" || kind === "return") && quantity < 0) {
    return { ok: false, message: "Este tipo de movimiento solo suma stock." };
  }
  if (kind === "adjustment" && !note?.trim()) {
    return { ok: false, message: "Un ajuste necesita una nota que explique el motivo." };
  }
  const stockAfter = currentStock + quantity;
  if (stockAfter < 0) {
    return { ok: false, message: `No alcanza el stock: hay ${currentStock}.` };
  }
  return { ok: true, stockAfter };
}

export function totalStock(variants: { stock: number; isActive: boolean }[]) {
  return variants.reduce((sum, v) => sum + (v.isActive ? v.stock : 0), 0);
}
