import Link from "next/link";

import { StockForm } from "@/features/catalog/products/components/stock-form";
import { cx } from "@/lib/cx";

import type { StockRow } from "../organize";

/** Un producto por fila con el stock de cada talle a la vista; el ajuste se abre en la misma fila. */
export function StockList({ rows }: { rows: StockRow[] }) {
  if (rows.length === 0) return <p className="mt-6 text-muted">No hay productos para mostrar.</p>;
  return (
    <ul className="mt-4 divide-y divide-border border-y border-border">
      {rows.map((row) => (
        <li key={row.productId} className="grid gap-2 py-3">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <Link href={`/admin/productos/${row.productId}`} className="font-semibold">
              {row.name}
            </Link>
            <Link
              href={`/admin/stock/movimientos?producto=${row.productId}`}
              className="text-admin-small"
            >
              Ver movimientos
            </Link>
          </div>
          <ul className="flex flex-wrap gap-2">
            {row.variants.map((v) => (
              <li
                key={v.id}
                className={cx(
                  "num-tab rounded-chapa px-2 py-1 text-admin-small font-semibold",
                  v.stock === 0
                    ? "bg-danger-soft text-danger"
                    : v.stock <= row.threshold
                      ? "bg-warning-soft text-warning"
                      : "bg-cream-200",
                )}
              >
                {v.label}: {v.stock === 0 ? "agotado" : v.stock}
              </li>
            ))}
            {row.variants.length === 0 ? <li className="text-muted">Sin talles activos</li> : null}
          </ul>
          {row.variants.length > 0 ? (
            <details>
              <summary className="min-h-10 cursor-pointer py-2 font-semibold">Ajustar</summary>
              <StockForm productId={row.productId} variants={row.variants} />
            </details>
          ) : null}
        </li>
      ))}
    </ul>
  );
}
