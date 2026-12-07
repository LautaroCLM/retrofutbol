import Link from "next/link";

import { Button } from "@/components/ui/button";
import { requireStaff } from "@/features/auth/staff";
import { formatWhen } from "@/features/orders/admin/date";
import { customerWhatsappUrl } from "@/features/orders/admin/whatsapp";
import { markWithdrawalHandled } from "@/features/withdrawal/actions";
import { listWithdrawals } from "@/features/withdrawal/admin";

export const instant = false;

export const metadata = { title: "Arrepentimientos" };

export default async function ArrepentimientosPage() {
  await requireStaff();
  const rows = await listWithdrawals();
  return (
    <>
      <Link href="/admin/pedidos" className="mb-4 inline-block font-semibold">
        ← Pedidos
      </Link>
      <h1 className="text-admin-h1 font-bold">Arrepentimientos</h1>
      <p className="mt-2 text-muted">Solicitudes del botón de arrepentimiento de la tienda.</p>
      {rows.length === 0 ? (
        <p className="mt-6 text-muted">Todavía no hay solicitudes.</p>
      ) : (
        <ul className="mt-6 divide-y divide-border border-y border-border">
          {rows.map((r) => {
            const whatsapp = r.phone ? customerWhatsappUrl(r.phone, r.orderNumber) : null;
            return (
              <li key={r.code} className="grid gap-1 py-3">
                <p className="flex flex-wrap items-center gap-2">
                  <span className="num-tab font-bold">{r.code}</span>
                  <span className="text-admin-small text-muted">{formatWhen(r.createdAtMs)}</span>
                  <span className="text-admin-small font-bold">
                    {r.status === "pending" ? "Pendiente" : "Atendida"}
                  </span>
                </p>
                <p>
                  {r.fullName} ·{" "}
                  {r.orderId ? (
                    <Link href={`/admin/pedidos/${r.orderId}`}>Pedido {r.orderNumber}</Link>
                  ) : (
                    <span>Pedido {r.orderNumber} (no coincide con ninguno)</span>
                  )}
                </p>
                <p className="text-admin-small text-muted">
                  <a href={`mailto:${r.email}`}>{r.email}</a>
                  {r.phone ? ` · ${r.phone}` : ""}
                  {whatsapp ? (
                    <>
                      {" · "}
                      <a href={whatsapp} target="_blank" rel="noopener noreferrer">
                        WhatsApp
                      </a>
                    </>
                  ) : null}
                </p>
                {r.reason ? <p>Motivo: {r.reason}</p> : null}
                {r.status === "pending" ? (
                  <form action={markWithdrawalHandled} className="mt-1">
                    <input type="hidden" name="code" value={r.code} />
                    <Button type="submit" size="panel" variant="secundario">
                      Marcar como atendida
                    </Button>
                  </form>
                ) : null}
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
