import Link from "next/link";

import { requireStaff } from "@/features/auth/staff";
import { StockTools } from "@/features/inventory/components/stock-tools";
import { listRestockData } from "@/features/inventory/queries";
import {
  REASON_LABELS,
  restockCsv,
  restockList,
  SALES_WINDOW_DAYS,
  stockValue,
} from "@/features/inventory/restock";
import { formatPrice } from "@/lib/format";
import { cx } from "@/lib/cx";

export const instant = false;

export const metadata = { title: "Reposición" };

export default async function ReposicionPage() {
  await requireStaff();
  const variants = await listRestockData();
  const lines = restockList(variants);
  const value = stockValue(variants);
  const toOrder = lines.reduce((n, l) => n + l.suggested, 0);
  const withCost = lines.filter((l) => l.suggestedCost !== null);
  const estimated = withCost.reduce((n, l) => n + (l.suggestedCost ?? 0), 0);

  const card = "grid gap-1 rounded-etiqueta border border-border bg-tag p-4";
  return (
    <>
      <Link href="/admin/stock" className="mb-4 inline-block font-semibold print:hidden">
        ← Stock
      </Link>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-admin-h1 font-bold">Reposición</h1>
        {lines.length ? <StockTools csv={restockCsv(lines)} filename="reposicion" /> : null}
      </div>
      <p className="mt-1 hidden text-admin-small print:block">
        {new Date().toLocaleDateString("es-AR", { dateStyle: "long" })}
      </p>

      <section aria-labelledby="valor" className="mt-6 grid gap-3">
        <h2 id="valor" className="text-admin-h2 font-bold">
          Valor del stock
        </h2>
        <div className="num-tab grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className={card}>
            <span className="text-admin-small text-muted">Camisetas en el depósito</span>
            <strong className="text-admin-h2">{value.units}</strong>
          </div>
          <div className={card}>
            <span className="text-admin-small text-muted">Lo que te costaron</span>
            <strong className="text-admin-h2">{formatPrice(value.atCost)}</strong>
          </div>
          <div className={card}>
            <span className="text-admin-small text-muted">Vendiendo todo a precio de lista</span>
            <strong className="text-admin-h2">{formatPrice(value.atPrice)}</strong>
          </div>
          <div className={card}>
            <span className="text-admin-small text-muted">Ganancia posible</span>
            <strong className={cx("text-admin-h2", value.margin < 0 && "text-danger")}>
              {formatPrice(value.margin)}
            </strong>
          </div>
        </div>
        {value.productsWithoutCost ? (
          <p className="rounded-chapa bg-warning-soft px-3 py-2 text-admin-small font-semibold text-warning">
            {value.productsWithoutCost === 1
              ? "1 camiseta no tiene costo cargado"
              : `${value.productsWithoutCost} camisetas no tienen costo cargado`}{" "}
            ({value.unitsWithoutCost} u.): no entran en el costo ni en la ganancia. Cargalo en cada
            producto, en «Costo de compra».
          </p>
        ) : null}
      </section>

      <section aria-labelledby="pedir" className="mt-10 grid gap-3">
        <h2 id="pedir" className="text-admin-h2 font-bold">
          Qué conviene pedir
        </h2>
        <p className="max-w-3xl text-admin-small text-muted">
          Para cada talle publicado se sugiere llegar a lo que se vendió en los últimos{" "}
          {SALES_WINDOW_DAYS} días, sin quedar en el mínimo de stock y alcanzando para todos los que
          esperan aviso. Primero van los agotados y los que tienen gente esperando.
        </p>
        {lines.length === 0 ? (
          <p className="font-semibold">No hay nada urgente para reponer.</p>
        ) : (
          <>
            <p className="num-tab font-semibold">
              {lines.length} {lines.length === 1 ? "talle" : "talles"} · {toOrder}{" "}
              {toOrder === 1 ? "camiseta" : "camisetas"} para pedir
              {withCost.length
                ? ` · costo estimado ${formatPrice(estimated)}${
                    withCost.length < lines.length ? " (sin contar las que no tienen costo)" : ""
                  }`
                : ""}
            </p>
            <div className="overflow-x-auto rounded-etiqueta border border-border print:overflow-visible">
              <table className="num-tab w-full border-collapse text-admin-small">
                <thead>
                  <tr className="border-b border-border text-left">
                    <th scope="col" className="px-3 py-2">
                      Camiseta y talle
                    </th>
                    <th scope="col" className="px-2 py-2 text-center">
                      Stock
                    </th>
                    <th scope="col" className="px-2 py-2 text-center">
                      Vendidas ({SALES_WINDOW_DAYS} días)
                    </th>
                    <th scope="col" className="px-2 py-2 text-center">
                      Esperan aviso
                    </th>
                    <th scope="col" className="px-2 py-2 text-center">
                      Pedir
                    </th>
                    <th scope="col" className="px-3 py-2 text-right">
                      Costo estimado
                    </th>
                    <th scope="col" className="px-3 py-2">
                      Motivo
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {lines.map((l) => (
                    <tr key={`${l.productId}|${l.variantId}`}>
                      <th scope="row" className="px-3 py-2 text-left font-normal">
                        <Link href={`/admin/productos/${l.productId}`} className="font-semibold">
                          {l.productName}
                        </Link>{" "}
                        · {l.label}
                      </th>
                      <td
                        className={cx(
                          "px-2 py-2 text-center font-semibold",
                          l.stock <= 0 ? "text-danger" : l.stock <= l.threshold && "text-warning",
                        )}
                      >
                        {l.stock}
                        <span className="font-normal text-muted"> / mín. {l.threshold}</span>
                      </td>
                      <td className="px-2 py-2 text-center">{l.sold}</td>
                      <td className="px-2 py-2 text-center">{l.waiting || "—"}</td>
                      <td className="px-2 py-2 text-center text-admin-body font-bold">
                        {l.suggested}
                      </td>
                      <td className="px-3 py-2 text-right whitespace-nowrap">
                        {l.suggestedCost === null ? (
                          <span className="text-muted">Sin costo</span>
                        ) : (
                          formatPrice(l.suggestedCost)
                        )}
                      </td>
                      <td className="px-3 py-2">
                        {l.reasons.map((r) => REASON_LABELS[r]).join(" · ")}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </section>
    </>
  );
}
