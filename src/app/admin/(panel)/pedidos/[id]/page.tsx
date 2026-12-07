import Link from "next/link";
import { notFound } from "next/navigation";

import { requireStaff } from "@/features/auth/staff";
import { OrderDetailView } from "@/features/orders/admin/components/order-detail";
import { getOrderDetail } from "@/features/orders/admin/queries";
import { resolveStaffNames } from "@/features/orders/admin/staff-names";

export const instant = false;

export const metadata = { title: "Pedido" };

export default async function PedidoPage({ params }: { params: Promise<{ id: string }> }) {
  await requireStaff();
  const { id } = await params;
  const order = await getOrderDetail(id);
  if (!order) notFound();
  const staffNames = await resolveStaffNames(order.history.map((h) => h.changedBy));
  return (
    <>
      <Link href="/admin/pedidos" className="mb-4 inline-block font-semibold">
        ← Pedidos
      </Link>
      <OrderDetailView order={order} staffNames={staffNames} />
    </>
  );
}
