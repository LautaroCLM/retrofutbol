import Link from "next/link";

import { StatusBadge } from "@/components/ui/status-badge";
import { formatPrice } from "@/lib/format";

import { BADGE_FOR } from "../../status";
import { PAYMENT_LABELS } from "../../types";
import { formatWhen } from "../date";
import type { OrderRow } from "../queries";

export function OrderList({ orders }: { orders: OrderRow[] }) {
  if (orders.length === 0) return <p className="mt-6 text-muted">No hay pedidos para mostrar.</p>;
  return (
    <ul className="divide-y divide-border border-b border-border">
      {orders.map((o) => (
        <li key={o.id}>
          <Link
            href={`/admin/pedidos/${o.id}`}
            className="grid min-h-16 grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1 py-3 no-underline"
          >
            <span className="flex flex-wrap items-center gap-2">
              <span className="num-tab font-bold">{o.number}</span>
              <StatusBadge status={BADGE_FOR[o.status]} />
            </span>
            <span className="num-tab text-right font-bold">{formatPrice(o.total)}</span>
            <span className="text-admin-small text-muted">
              {o.contactName} · {o.itemCount} {o.itemCount === 1 ? "camiseta" : "camisetas"} ·{" "}
              {PAYMENT_LABELS[o.paymentMethod]}
            </span>
            <span className="text-right text-admin-small text-muted">
              {formatWhen(o.createdAtMs)}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
