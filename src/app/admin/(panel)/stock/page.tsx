import Link from "next/link";

import { requireStaff } from "@/features/auth/staff";
import { StockGrid } from "@/features/inventory/components/stock-grid";
import { StockList } from "@/features/inventory/components/stock-list";
import { StockTools } from "@/features/inventory/components/stock-tools";
import {
  organizeStock,
  parseStockSort,
  sizeColumns,
  stockCsv,
  STOCK_SORTS,
  type StockSort,
} from "@/features/inventory/organize";
import { listStock } from "@/features/inventory/queries";
import { countPendingAlerts } from "@/features/stock-alerts/repository";
import { normalize } from "@/features/storefront/filters";
import { cx } from "@/lib/cx";

export const instant = false;

export const metadata = { title: "Stock" };

type Props = {
  searchParams: Promise<{ q?: string; filtro?: string; vista?: string; orden?: string }>;
};

type State = { q: string; onlyLow: boolean; list: boolean; sort: StockSort };

/** Arma el link de la página cambiando solo lo indicado y omitiendo lo que está por defecto. */
function stockHref(state: State, patch: Partial<State> = {}) {
  const s = { ...state, ...patch };
  const params = new URLSearchParams();
  if (s.q) params.set("q", s.q);
  if (s.onlyLow) params.set("filtro", "bajo");
  if (s.list) params.set("vista", "lista");
  if (s.sort !== "nombre") params.set("orden", s.sort);
  const query = params.toString();
  return query ? `/admin/stock?${query}` : "/admin/stock";
}

export default async function StockPage({ searchParams }: Props) {
  await requireStaff();
  const params = await searchParams;
  const state: State = {
    q: (params.q ?? "").slice(0, 80).trim(),
    onlyLow: params.filtro === "bajo",
    list: params.vista === "lista",
    sort: parseStockSort(params.orden),
  };
  const needle = normalize(state.q);
  const [stock, pendingAlerts] = await Promise.all([listStock(), countPendingAlerts()]);
  const rows = stock.filter(
    (r) =>
      (!needle ||
        normalize([r.name, r.teamName, r.location].filter(Boolean).join(" ")).includes(needle)) &&
      (!state.onlyLow || r.variants.some((v) => v.stock <= r.threshold)),
  );
  const groups = organizeStock(rows, state.sort);
  const columns = sizeColumns(rows);

  const tab = (active: boolean) =>
    cx(
      "flex h-10 items-center rounded-chapa px-3 font-semibold no-underline",
      active ? "bg-selected text-cream-50" : "bg-cream-200 text-strong",
    );
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-admin-h1 font-bold">Stock</h1>
        <div className="flex flex-wrap gap-x-5 gap-y-1 print:hidden">
          <Link href="/admin/stock/reposicion" className="font-semibold">
            Reposición y valor
          </Link>
          <Link href="/admin/stock/conteo" className="font-semibold">
            Hacer un conteo
          </Link>
          <Link href="/admin/stock/avisos" className="font-semibold">
            Avisos de reposición{pendingAlerts ? ` (${pendingAlerts})` : ""}
          </Link>
          <Link href="/admin/stock/movimientos" className="font-semibold">
            Historial de movimientos
          </Link>
        </div>
      </div>
      <p className="mt-1 hidden text-admin-small print:block">
        {new Date().toLocaleDateString("es-AR", { dateStyle: "long" })} · ordenado por{" "}
        {STOCK_SORTS[state.sort].toLowerCase()}
        {state.onlyLow ? " · solo bajo o agotado" : ""}
      </p>

      <div className="mt-4 flex flex-wrap items-end gap-x-4 gap-y-3 print:hidden">
        <form role="search" className="flex w-full max-w-md gap-2">
          {state.onlyLow ? <input type="hidden" name="filtro" value="bajo" /> : null}
          {state.list ? <input type="hidden" name="vista" value="lista" /> : null}
          {state.sort !== "nombre" ? <input type="hidden" name="orden" value={state.sort} /> : null}
          <input
            type="search"
            name="q"
            defaultValue={state.q}
            placeholder="Buscar camiseta, equipo o ubicación"
            aria-label="Buscar camiseta, equipo o ubicación"
            className="h-[var(--field-height-admin)] min-w-0 flex-1 rounded-chapa border border-border-control bg-tag px-3"
          />
          <button
            type="submit"
            className="h-[var(--field-height-admin)] rounded-chapa bg-action px-4 font-bold text-cream-50"
          >
            Buscar
          </button>
        </form>
        <form className="flex items-end gap-2">
          {state.q ? <input type="hidden" name="q" value={state.q} /> : null}
          {state.onlyLow ? <input type="hidden" name="filtro" value="bajo" /> : null}
          {state.list ? <input type="hidden" name="vista" value="lista" /> : null}
          <label className="grid gap-1 font-semibold">
            Ordenar y agrupar por
            <select
              name="orden"
              defaultValue={state.sort}
              className="h-[var(--field-height-admin)] rounded-chapa border border-border-control bg-tag px-2 font-normal"
            >
              {Object.entries(STOCK_SORTS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          <button
            type="submit"
            className="h-[var(--field-height-admin)] rounded-chapa bg-cream-200 px-3 font-semibold"
          >
            Aplicar
          </button>
        </form>
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-3 print:hidden">
        <div className="flex flex-wrap gap-3">
          <nav aria-label="Filtro de stock" className="flex gap-1">
            <Link href={stockHref(state, { onlyLow: false })} className={tab(!state.onlyLow)}>
              Todo
            </Link>
            <Link href={stockHref(state, { onlyLow: true })} className={tab(state.onlyLow)}>
              Bajo o agotado
            </Link>
          </nav>
          <nav aria-label="Vista" className="flex gap-1">
            <Link href={stockHref(state, { list: false })} className={tab(!state.list)}>
              Grilla
            </Link>
            <Link href={stockHref(state, { list: true })} className={tab(state.list)}>
              Lista para ajustar
            </Link>
          </nav>
        </div>
        {state.list ? null : <StockTools csv={stockCsv(groups, columns)} />}
      </div>

      {state.list ? (
        <StockList rows={groups.flatMap((g) => g.rows)} />
      ) : (
        <StockGrid
          groups={groups}
          columns={columns}
          adjustHref={(r) => stockHref(state, { list: true, q: r.name })}
        />
      )}
    </>
  );
}
