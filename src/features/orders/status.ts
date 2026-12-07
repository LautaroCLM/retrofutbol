import type { OrderStatus as BadgeStatus } from "@/components/ui/status-badge";

import type { OrderStatus } from "./types";

/** Del estado interno al que muestra la insignia (la insignia habla en español). */
export const BADGE_FOR: Record<OrderStatus, BadgeStatus> = {
  pending_payment: "pendiente_pago",
  paid: "pagado",
  preparing: "en_preparacion",
  shipped: "despachado",
  ready_for_pickup: "listo_retiro",
  delivered: "entregado",
  cancelled: "cancelado",
};
