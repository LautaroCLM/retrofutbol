import { cx } from "@/lib/cx";
import { formatPrice } from "@/lib/format";

import { variation, type Metrics } from "../metrics";

function Delta({ current, previous }: { current: number; previous: number }) {
  const v = variation(current, previous);
  if (v === null) return <span className="text-admin-small text-muted">Sin período anterior</span>;
  return (
    <span
      className={cx(
        "text-admin-small font-semibold",
        v > 0 && "text-success",
        v < 0 && "text-danger",
        v === 0 && "text-muted",
      )}
    >
      {v > 0 ? "▲" : v < 0 ? "▼" : "="} {Math.abs(v)}% vs. período anterior
    </span>
  );
}

type Props = { current: Metrics; previous: Metrics };

export function KpiRow({ current, previous }: Props) {
  const items = [
    {
      label: "Facturación",
      value: formatPrice(current.revenue),
      c: current.revenue,
      p: previous.revenue,
    },
    { label: "Pedidos", value: String(current.orders), c: current.orders, p: previous.orders },
    {
      label: "Ticket promedio",
      value: formatPrice(current.averageTicket),
      c: current.averageTicket,
      p: previous.averageTicket,
    },
    {
      label: "Camisetas vendidas",
      value: String(current.units),
      c: current.units,
      p: previous.units,
    },
  ];
  return (
    <dl className="grid grid-cols-2 gap-x-4 gap-y-5 lg:grid-cols-4">
      {items.map((i) => (
        <div key={i.label} className="grid gap-0.5 border-t-2 border-ink pt-2">
          <dt className="text-admin-small text-muted">{i.label}</dt>
          <dd className="num-tab text-admin-h1 font-bold">{i.value}</dd>
          <dd>
            <Delta current={i.c} previous={i.p} />
          </dd>
        </div>
      ))}
    </dl>
  );
}
