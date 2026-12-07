import Link from "next/link";

import { cx } from "@/lib/cx";

import { STATUS_LABELS } from "../../transitions";
import { ORDER_STATUSES, type OrderStatus } from "../../types";

type Props = { current: OrderStatus | null; counts: Record<OrderStatus, number>; query: string };

/** Pestañas por estado con su contador. Son links (la URL guarda el filtro). */
export function StatusTabs({ current, counts, query }: Props) {
  const total = ORDER_STATUSES.reduce((n, s) => n + counts[s], 0);
  const href = (status: OrderStatus | null) => {
    const p = new URLSearchParams();
    if (status) p.set("estado", status);
    if (query) p.set("q", query);
    const qs = p.toString();
    return qs ? `/admin/pedidos?${qs}` : "/admin/pedidos";
  };
  const tabs: { status: OrderStatus | null; label: string; count: number }[] = [
    { status: null, label: "Todos", count: total },
    ...ORDER_STATUSES.map((s) => ({ status: s, label: STATUS_LABELS[s], count: counts[s] })),
  ];
  return (
    <nav aria-label="Estado del pedido" className="-mx-4 overflow-x-auto px-4 lg:mx-0 lg:px-0">
      <ul className="flex w-max gap-1 border-b border-border">
        {tabs.map((t) => (
          <li key={t.label}>
            <Link
              href={href(t.status)}
              aria-current={t.status === current ? "page" : undefined}
              className={cx(
                "flex h-11 items-center gap-2 border-b-2 px-3 font-semibold whitespace-nowrap no-underline",
                t.status === current ? "border-ink text-strong" : "border-transparent text-muted",
              )}
            >
              {t.label}
              <span className="num-tab rounded-chapa bg-cream-200 px-1.5 text-admin-small">
                {t.count}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
