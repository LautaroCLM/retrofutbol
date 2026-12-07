import { cx } from "@/lib/cx";

import { Icon, type IconName } from "./icon";

export type OrderStatus =
  | "pendiente_pago"
  | "pagado"
  | "en_preparacion"
  | "despachado"
  | "listo_retiro"
  | "entregado"
  | "cancelado";

const STATUS: Record<OrderStatus, { label: string; icon: IconName; tone: string }> = {
  pendiente_pago: { label: "Esperando pago", icon: "reloj", tone: "bg-warning-soft text-warning" },
  pagado: { label: "Pagado", icon: "check", tone: "bg-info-soft text-info" },
  en_preparacion: { label: "En preparación", icon: "stock", tone: "bg-cream-200 text-ink" },
  despachado: { label: "Despachado", icon: "camion", tone: "bg-success-soft text-success" },
  listo_retiro: {
    label: "Listo para retirar",
    icon: "local",
    tone: "bg-success-soft text-success",
  },
  entregado: { label: "Entregado", icon: "check", tone: "bg-success-soft text-success" },
  cancelado: { label: "Cancelado", icon: "cerrar", tone: "bg-danger-soft text-danger" },
};

/** Estado de pedido del panel: siempre ícono más texto, nunca solo color. */
export function StatusBadge({ status }: { status: OrderStatus }) {
  const { label, icon, tone } = STATUS[status];
  return (
    <span
      className={cx(
        "inline-flex h-6 items-center gap-1.5 rounded-chapa px-2 text-admin-small font-bold",
        tone,
      )}
    >
      <Icon name={icon} size="sm" className="size-3.5" />
      {label}
    </span>
  );
}
