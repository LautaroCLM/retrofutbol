import Link from "next/link";

import { Icon } from "@/components/ui/icon";

import type { LowStockItem } from "../low-stock";

export function LowStockList({ items, total }: { items: LowStockItem[]; total: number }) {
  if (items.length === 0) return <p className="text-muted">No hay talles con stock bajo.</p>;
  return (
    <>
      <ul className="divide-y divide-border border-y border-border">
        {items.map((i) => (
          <li key={`${i.productId}-${i.variantLabel}`}>
            <Link
              href={`/admin/productos/${i.productId}`}
              className="flex min-h-12 items-center gap-2 py-2 no-underline"
            >
              <span className="flex-1">
                <span className="font-semibold">{i.productName}</span>
                <span className="text-muted"> · {i.variantLabel}</span>
              </span>
              <span
                className={`flex items-center gap-1 text-admin-small font-bold ${i.soldOut ? "text-danger" : "text-warning"}`}
              >
                <Icon name="alerta" size="sm" className="size-3.5" />
                {i.soldOut ? "Agotado" : `Quedan ${i.stock}`}
              </span>
            </Link>
          </li>
        ))}
      </ul>
      {total > items.length ? (
        <p className="mt-1 text-admin-small text-muted">y {total - items.length} más.</p>
      ) : null}
    </>
  );
}
