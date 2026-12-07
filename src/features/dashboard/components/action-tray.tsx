import Link from "next/link";

import { Icon, type IconName } from "@/components/ui/icon";
import type { OrderStatus } from "@/features/orders/types";

type Props = { counts: Record<OrderStatus, number>; lowStock: number };

/** Lo que hay que resolver hoy, con link directo. Si no hay nada, lo dice. */
export function ActionTray({ counts, lowStock }: Props) {
  const rows: { icon: IconName; label: string; hint: string; count: number; href: string }[] = [
    {
      icon: "reloj",
      label: "Por cobrar",
      hint: "Esperando la transferencia o el retiro",
      count: counts.pending_payment,
      href: "/admin/pedidos?estado=pending_payment",
    },
    {
      icon: "check",
      label: "Por preparar",
      hint: "Ya pagados, falta empezar",
      count: counts.paid,
      href: "/admin/pedidos?estado=paid",
    },
    {
      icon: "camion",
      label: "Por despachar o entregar",
      hint: "En preparación",
      count: counts.preparing,
      href: "/admin/pedidos?estado=preparing",
    },
    {
      icon: "stock",
      label: "Stock bajo o agotado",
      hint: "Talles para reponer",
      count: lowStock,
      href: "/admin/stock?filtro=bajo",
    },
  ];
  const pending = rows.filter((r) => r.count > 0);
  return (
    <section aria-labelledby="bandeja">
      <h2 id="bandeja" className="text-admin-h2 font-bold">
        Para resolver
      </h2>
      {pending.length === 0 ? (
        <p className="mt-2 text-muted">Todo al día: no hay nada pendiente.</p>
      ) : (
        <ul className="mt-2 divide-y divide-border border-y border-border">
          {pending.map((r) => (
            <li key={r.label}>
              <Link href={r.href} className="flex min-h-14 items-center gap-3 py-2 no-underline">
                <Icon name={r.icon} />
                <span className="grid flex-1">
                  <span className="font-semibold">{r.label}</span>
                  <span className="text-admin-small text-muted">{r.hint}</span>
                </span>
                <span className="num-tab text-admin-h2 font-bold">{r.count}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
