import Link from "next/link";

import { requireStaff } from "@/features/auth/staff";
import { StockList } from "@/features/inventory/components/stock-list";
import { listStock } from "@/features/inventory/queries";
import { countPendingAlerts } from "@/features/stock-alerts/repository";
import { normalize } from "@/features/storefront/filters";
import { cx } from "@/lib/cx";

export const instant = false;

export const metadata = { title: "Stock" };

type Props = { searchParams: Promise<{ q?: string; filtro?: string }> };

export default async function StockPage({ searchParams }: Props) {
  await requireStaff();
  const { q = "", filtro } = await searchParams;
  const onlyLow = filtro === "bajo";
  const needle = normalize(q.slice(0, 80).trim());
  const [stock, pendingAlerts] = await Promise.all([listStock(), countPendingAlerts()]);
  const rows = stock.filter(
    (r) =>
      (!needle || normalize(r.name).includes(needle)) &&
      (!onlyLow || r.variants.some((v) => v.stock <= r.threshold)),
  );

  const tab = (active: boolean) =>
    cx(
      "flex h-10 items-center rounded-chapa px-3 font-semibold no-underline",
      active ? "bg-selected text-cream-50" : "bg-cream-200 text-strong",
    );
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-admin-h1 font-bold">Stock</h1>
        <div className="flex flex-wrap gap-x-5 gap-y-1">
          <Link href="/admin/stock/avisos" className="font-semibold">
            Avisos de reposición{pendingAlerts ? ` (${pendingAlerts})` : ""}
          </Link>
          <Link href="/admin/stock/movimientos" className="font-semibold">
            Historial de movimientos
          </Link>
        </div>
      </div>
      <form role="search" className="mt-4 flex max-w-md gap-2">
        {onlyLow ? <input type="hidden" name="filtro" value="bajo" /> : null}
        <input
          type="search"
          name="q"
          defaultValue={q}
          placeholder="Buscar producto"
          aria-label="Buscar producto"
          className="h-[var(--field-height-admin)] min-w-0 flex-1 rounded-chapa border border-border-control bg-tag px-3"
        />
        <button
          type="submit"
          className="h-[var(--field-height-admin)] rounded-chapa bg-action px-4 font-bold text-cream-50"
        >
          Buscar
        </button>
      </form>
      <nav aria-label="Filtro de stock" className="mt-3 flex gap-1">
        <Link href="/admin/stock" className={tab(!onlyLow)}>
          Todo
        </Link>
        <Link href="/admin/stock?filtro=bajo" className={tab(onlyLow)}>
          Bajo o agotado
        </Link>
      </nav>
      <StockList rows={rows} />
    </>
  );
}
