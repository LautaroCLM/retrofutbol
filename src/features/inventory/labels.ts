import type { MovementKind } from "./movements";

export const MOVEMENT_LABELS: Record<MovementKind, string> = {
  restock: "Reposición",
  sale_reservation: "Venta",
  reservation_release: "Devuelto por cancelación",
  adjustment: "Ajuste",
  return: "Devolución",
  count: "Conteo físico",
};
