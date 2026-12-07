import Link from "next/link";

import { formatPrice } from "@/lib/format";

import type { Metrics } from "../metrics";

export function TopProducts({ top }: { top: Metrics["top"] }) {
  if (top.length === 0) return <p className="text-muted">Sin ventas en este período.</p>;
  return (
    <ol className="divide-y divide-border border-y border-border">
      {top.map((p, i) => (
        <li key={p.productId} className="flex items-center gap-3 py-2">
          <span className="num-tab w-5 text-muted">{i + 1}</span>
          <Link href={`/admin/productos/${p.productId}`} className="flex-1 font-semibold">
            {p.name}
          </Link>
          <span className="num-tab text-right">
            {p.units} {p.units === 1 ? "unidad" : "unidades"}
            <span className="block text-admin-small text-muted">{formatPrice(p.revenue)}</span>
          </span>
        </li>
      ))}
    </ol>
  );
}
