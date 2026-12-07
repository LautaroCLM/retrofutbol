import type { OrderStatus, PaymentMethod, ShippingKind } from "./types";

type Context = { paymentMethod: PaymentMethod; shippingKind: ShippingKind };

/** Estados desde los que cancelar todavía devuelve el stock (la camiseta no salió del local). */
const CANCELLABLE: OrderStatus[] = ["pending_payment", "paid", "preparing", "ready_for_pickup"];

/**
 * Transiciones válidas de un pedido. Es la única fuente de verdad: el panel solo ofrece estos
 * botones y el servidor vuelve a validar. El efectivo al retirar no tiene paso «pagado»: se cobra
 * en el local.
 */
export function allowedTransitions(from: OrderStatus, ctx: Context): OrderStatus[] {
  const next: OrderStatus[] = [];
  switch (from) {
    case "pending_payment":
      next.push(ctx.paymentMethod === "cash_on_pickup" ? "preparing" : "paid");
      break;
    case "paid":
      next.push("preparing");
      break;
    case "preparing":
      next.push(ctx.shippingKind === "pickup" ? "ready_for_pickup" : "shipped");
      break;
    case "shipped":
    case "ready_for_pickup":
      next.push("delivered");
      break;
    default:
      break;
  }
  if (CANCELLABLE.includes(from)) next.push("cancelled");
  return next;
}

export const canTransition = (from: OrderStatus, to: OrderStatus, ctx: Context) =>
  allowedTransitions(from, ctx).includes(to);

/** El stock se devuelve solo al cancelar un pedido que todavía lo tenía reservado. */
export const releasesStock = (from: OrderStatus, to: OrderStatus) =>
  to === "cancelled" && CANCELLABLE.includes(from);

/** Texto del botón de cada paso (la acción principal cambia según el estado). */
export const ACTION_LABELS: Record<OrderStatus, string> = {
  pending_payment: "Volver a pendiente",
  paid: "Marcar como pagado",
  preparing: "Pasar a preparación",
  shipped: "Marcar como enviado",
  ready_for_pickup: "Listo para retirar",
  delivered: "Marcar como entregado",
  cancelled: "Cancelar pedido",
};

export const STATUS_LABELS: Record<OrderStatus, string> = {
  pending_payment: "Esperando pago",
  paid: "Pagado",
  preparing: "En preparación",
  shipped: "Despachado",
  ready_for_pickup: "Listo para retirar",
  delivered: "Entregado",
  cancelled: "Cancelado",
};
