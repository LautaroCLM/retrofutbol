import Link from "next/link";

import { requireStaff } from "@/features/auth/staff";
import { resolvePeriod } from "@/features/dashboard/period";
import { MOVEMENT_LABELS } from "@/features/inventory/labels";
import { MOVEMENT_KINDS } from "@/features/inventory/movements";
import { listMovements, listStock, MOVEMENTS_LIMIT } from "@/features/inventory/queries";
import { formatWhen } from "@/features/orders/admin/date";

export const instant = false;

export const metadata = { title: "Movimientos de stock" };

type Props = {
  searchParams: Promise<{ producto?: string; tipo?: string; desde?: string; hasta?: string }>;
};

const control =
  "h-[var(--field-height-admin)] rounded-chapa border border-border-control bg-tag px-2";

export default async function MovimientosPage({ searchParams }: Props) {
  await requireStaff();
  const { producto, tipo, desde, hasta } = await searchParams;
  const kind = MOVEMENT_KINDS.find((k) => k === tipo) ?? null;
  // Mismo criterio de fechas (hora argentina) que el inicio del panel; sin rango, todo.
  const range = desde && hasta ? resolvePeriod({ periodo: "rango", desde, hasta }, 0) : null;
  const dated = range?.key === "rango" ? range : null;

  const products = await listStock();
  const productId = products.some((p) => p.productId === producto) ? producto! : null;
  const movements = await listMovements({
    productId,
    kind,
    fromMs: dated?.startMs ?? null,
    toMs: dated?.endMs ?? null,
  });
  const names = new Map(products.map((p) => [p.productId, p]));

  return (
    <>
      <Link href="/admin/stock" className="mb-4 inline-block font-semibold">
        ← Stock
      </Link>
      <h1 className="text-admin-h1 font-bold">Movimientos de stock</h1>
      <form className="mt-4 flex flex-wrap items-end gap-3">
        <label className="grid text-admin-small text-muted">
          Producto
          <select name="producto" defaultValue={productId ?? ""} className={control}>
            <option value="">Todos</option>
            {products.map((p) => (
              <option key={p.productId} value={p.productId}>
                {p.name}
              </option>
            ))}
          </select>
        </label>
        <label className="grid text-admin-small text-muted">
          Tipo
          <select name="tipo" defaultValue={kind ?? ""} className={control}>
            <option value="">Todos</option>
            {MOVEMENT_KINDS.map((k) => (
              <option key={k} value={k}>
                {MOVEMENT_LABELS[k]}
              </option>
            ))}
          </select>
        </label>
        <label className="grid text-admin-small text-muted">
          Desde
          <input type="date" name="desde" defaultValue={desde} className={control} />
        </label>
        <label className="grid text-admin-small text-muted">
          Hasta
          <input type="date" name="hasta" defaultValue={hasta} className={control} />
        </label>
        <button
          type="submit"
          className="h-[var(--field-height-admin)] rounded-chapa bg-action px-4 font-bold text-cream-50"
        >
          Filtrar
        </button>
      </form>

      {movements.length === 0 ? (
        <p className="mt-6 text-muted">No hay movimientos con esos filtros.</p>
      ) : (
        <ul className="mt-6 divide-y divide-border border-y border-border">
          {movements.map((m) => {
            const product = names.get(m.productId);
            const size = product?.variants.find((v) => v.id === m.variantId)?.label;
            return (
              <li key={m.id} className="grid grid-cols-[1fr_auto] gap-x-3 py-2">
                <span className="font-semibold">
                  {product?.name ?? m.productId}
                  {size ? ` · ${size}` : ""}
                </span>
                <span className="num-tab text-right font-bold">
                  {m.quantity > 0 ? `+${m.quantity}` : m.quantity}
                </span>
                <span className="text-admin-small text-muted">
                  {MOVEMENT_LABELS[m.kind]} · {formatWhen(m.atMs)}
                  {m.note ? ` · ${m.note}` : ""}
                </span>
                <span className="num-tab text-right text-admin-small text-muted">
                  quedan {m.stockAfter}
                </span>
              </li>
            );
          })}
        </ul>
      )}
      {movements.length === MOVEMENTS_LIMIT ? (
        <p className="mt-2 text-admin-small text-muted">
          Se muestran los últimos {MOVEMENTS_LIMIT}. Filtrá para ver más atrás.
        </p>
      ) : null}
    </>
  );
}
