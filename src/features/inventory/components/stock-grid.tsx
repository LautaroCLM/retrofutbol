import Link from "next/link";

import { cx } from "@/lib/cx";

import { rowTotal, stockIn, type StockGroup, type StockRow } from "../organize";
import { LocationForm } from "./location-form";

function cellTone(stock: number, threshold: number) {
  return stock === 0
    ? "bg-danger-soft text-danger"
    : stock <= threshold
      ? "bg-warning-soft text-warning"
      : "";
}

/**
 * Una fila por camiseta y una columna por talle: se ve de un vistazo qué hay y qué falta.
 * En rojo lo agotado, en amarillo lo que está por debajo del mínimo; «—» si no tiene ese talle.
 */
export function StockGrid({
  groups,
  columns,
  adjustHref,
}: {
  groups: StockGroup[];
  columns: string[];
  adjustHref: (row: StockRow) => string;
}) {
  const rows = groups.flatMap((g) => g.rows);
  if (rows.length === 0) return <p className="mt-6 text-muted">No hay productos para mostrar.</p>;
  const colTotals = columns.map((c) => rows.reduce((n, r) => n + (stockIn(r, c) ?? 0), 0));
  const total = rows.reduce((n, r) => n + rowTotal(r), 0);
  const span = columns.length + 4;
  const sticky = "sticky left-0 z-[1] bg-admin-bg print:static";
  return (
    <div className="mt-4 overflow-x-auto rounded-etiqueta border border-border print:overflow-visible print:border-0">
      <table className="num-tab w-full border-collapse text-admin-small">
        <caption className="sr-only">Stock por camiseta y talle</caption>
        <thead>
          <tr className="border-b border-border text-left">
            <th scope="col" className={cx(sticky, "min-w-44 px-3 py-2 font-semibold")}>
              Camiseta
            </th>
            <th scope="col" className="px-3 py-2 font-semibold">
              Ubicación
            </th>
            {columns.map((c) => (
              <th
                key={c}
                scope="col"
                className="px-2 py-2 text-center font-semibold whitespace-nowrap"
              >
                {c}
              </th>
            ))}
            <th scope="col" className="px-3 py-2 text-center font-bold">
              Total
            </th>
            <th scope="col" className="px-3 py-2 print:hidden">
              <span className="sr-only">Acciones</span>
            </th>
          </tr>
        </thead>
        {groups.map((g, gi) => (
          <tbody key={g.label ?? gi} className="divide-y divide-border">
            {g.label ? (
              <tr className="bg-cream-200">
                <th scope="colgroup" colSpan={span} className="px-3 py-1.5 text-left font-bold">
                  <span className="sticky left-3">
                    {g.label}{" "}
                    <span className="font-normal text-muted">
                      · {g.rows.length} {g.rows.length === 1 ? "camiseta" : "camisetas"},{" "}
                      {g.rows.reduce((n, r) => n + rowTotal(r), 0)} u.
                    </span>
                  </span>
                </th>
              </tr>
            ) : null}
            {g.rows.map((r) => (
              <tr key={r.productId} className="align-middle">
                <th scope="row" className={cx(sticky, "px-3 py-2 text-left font-normal")}>
                  <Link href={`/admin/productos/${r.productId}`} className="font-semibold">
                    {r.name}
                  </Link>
                  {r.teamName || r.seasonLabel ? (
                    <span className="block text-muted">
                      {[r.teamName, r.seasonLabel].filter(Boolean).join(" · ")}
                    </span>
                  ) : null}
                  {r.status !== "published" ? (
                    <span className="block text-muted">Borrador</span>
                  ) : null}
                </th>
                <td className="px-3 py-2">
                  <LocationForm productId={r.productId} name={r.name} location={r.location} />
                </td>
                {columns.map((c) => {
                  const stock = stockIn(r, c);
                  return (
                    <td key={c} className="px-1 py-2 text-center">
                      {stock === null ? (
                        <span className="text-muted" aria-label="No tiene este talle">
                          —
                        </span>
                      ) : (
                        <span
                          className={cx(
                            "inline-block min-w-8 rounded-chapa px-1.5 py-0.5 font-semibold",
                            cellTone(stock, r.threshold),
                          )}
                        >
                          {stock}
                        </span>
                      )}
                    </td>
                  );
                })}
                <td className="px-3 py-2 text-center font-bold">{rowTotal(r)}</td>
                <td className="px-3 py-2 whitespace-nowrap print:hidden">
                  {r.variants.length > 0 ? (
                    <Link href={adjustHref(r)} className="font-semibold">
                      Ajustar
                    </Link>
                  ) : null}
                </td>
              </tr>
            ))}
          </tbody>
        ))}
        <tfoot>
          <tr className="border-t-2 border-border font-bold">
            <th scope="row" className={cx(sticky, "px-3 py-2 text-left")}>
              Total
            </th>
            <td className="px-3 py-2 font-normal text-muted">
              {rows.length} {rows.length === 1 ? "camiseta" : "camisetas"}
            </td>
            {colTotals.map((n, i) => (
              <td key={columns[i]} className="px-1 py-2 text-center">
                {n}
              </td>
            ))}
            <td className="px-3 py-2 text-center">{total}</td>
            <td className="print:hidden" />
          </tr>
        </tfoot>
      </table>
    </div>
  );
}
