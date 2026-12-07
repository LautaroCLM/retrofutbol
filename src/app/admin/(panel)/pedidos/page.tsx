import Link from "next/link";

import { requireStaff } from "@/features/auth/staff";
import { OrderList } from "@/features/orders/admin/components/order-list";
import { StatusTabs } from "@/features/orders/admin/components/status-tabs";
import { countOrdersByStatus, listOrders } from "@/features/orders/admin/queries";
import { countPendingWithdrawals } from "@/features/withdrawal/admin";
import { ORDER_STATUSES, type OrderStatus } from "@/features/orders/types";

export const instant = false;

export const metadata = { title: "Pedidos" };

type Props = { searchParams: Promise<{ estado?: string; q?: string }> };

export default async function PedidosPage({ searchParams }: Props) {
  await requireStaff();
  const { estado, q = "" } = await searchParams;
  const status = ORDER_STATUSES.find((s) => s === estado) ?? null;
  const query = q.slice(0, 80);
  const [orders, counts, pendingWithdrawals] = await Promise.all([
    listOrders(status, query),
    countOrdersByStatus(),
    countPendingWithdrawals(),
  ]);

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-admin-h1 font-bold">Pedidos</h1>
        <Link href="/admin/arrepentimientos" className="font-semibold">
          Arrepentimientos
          {pendingWithdrawals > 0 ? ` (${pendingWithdrawals} pendientes)` : ""}
        </Link>
      </div>
      <form role="search" className="mt-4 flex max-w-md gap-2">
        {status ? <input type="hidden" name="estado" value={status} /> : null}
        <input
          type="search"
          name="q"
          defaultValue={query}
          placeholder="Número, nombre o email"
          aria-label="Buscar pedidos"
          className="h-[var(--field-height-admin)] min-w-0 flex-1 rounded-chapa border border-border-control bg-tag px-3"
        />
        <button
          type="submit"
          className="h-[var(--field-height-admin)] rounded-chapa bg-action px-4 font-bold text-cream-50 hover:bg-action-hover"
        >
          Buscar
        </button>
      </form>
      <div className="mt-4">
        <StatusTabs current={status satisfies OrderStatus | null} counts={counts} query={query} />
      </div>
      <OrderList orders={orders} />
    </>
  );
}
