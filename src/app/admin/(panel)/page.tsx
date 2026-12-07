import { requireStaff } from "@/features/auth/staff";
import { ActionTray } from "@/features/dashboard/components/action-tray";
import { KpiRow } from "@/features/dashboard/components/kpi-row";
import { LowStockList } from "@/features/dashboard/components/low-stock-list";
import { PeriodPicker } from "@/features/dashboard/components/period-picker";
import { SalesChart } from "@/features/dashboard/components/sales-chart";
import { TopProducts } from "@/features/dashboard/components/top-products";
import { computeMetrics } from "@/features/dashboard/metrics";
import { resolveCurrentPeriod } from "@/features/dashboard/period";
import { getLowStock, getSales } from "@/features/dashboard/queries";
import { OrderList } from "@/features/orders/admin/components/order-list";
import { countOrdersByStatus, listOrders } from "@/features/orders/admin/queries";

export const instant = false;

type Props = { searchParams: Promise<{ periodo?: string; desde?: string; hasta?: string }> };

export default async function AdminHome({ searchParams }: Props) {
  // Cada página del panel verifica por su cuenta: el layout no alcanza como barrera.
  await requireStaff();
  const period = resolveCurrentPeriod(await searchParams);
  const [sales, previousSales, counts, lowStock, recent] = await Promise.all([
    getSales(period.startMs, period.endMs),
    getSales(period.prevStartMs, period.prevEndMs),
    countOrdersByStatus(),
    getLowStock(),
    listOrders(null, ""),
  ]);
  const current = computeMetrics(sales, period);
  const previous = computeMetrics(previousSales, { days: [] });

  const section = "grid content-start gap-3";
  return (
    <div className="grid gap-8">
      <h1 className="text-admin-h1 font-bold">Inicio</h1>
      <ActionTray counts={counts} lowStock={lowStock.total} />

      <section aria-labelledby="ventas" className="grid gap-4">
        <h2 id="ventas" className="text-admin-h2 font-bold">
          Ventas · {period.label}
        </h2>
        <PeriodPicker period={period} />
        <KpiRow current={current} previous={previous} />
        <SalesChart daily={current.daily} />
        <p className="text-admin-small text-muted">
          Cuentan los pedidos pagados o posteriores (nunca pendientes ni cancelados), por fecha del
          pedido.
        </p>
      </section>

      <div className="grid gap-8 lg:grid-cols-2">
        <section aria-labelledby="top" className={section}>
          <h2 id="top" className="text-admin-h2 font-bold">
            Más vendidos
          </h2>
          <TopProducts top={current.top} />
        </section>
        <section aria-labelledby="stock" className={section}>
          <h2 id="stock" className="text-admin-h2 font-bold">
            Stock bajo
          </h2>
          <LowStockList items={lowStock.items} total={lowStock.total} />
        </section>
      </div>

      <section aria-labelledby="ultimos" className={section}>
        <h2 id="ultimos" className="text-admin-h2 font-bold">
          Últimos pedidos
        </h2>
        <OrderList orders={recent.slice(0, 5)} />
      </section>
    </div>
  );
}
