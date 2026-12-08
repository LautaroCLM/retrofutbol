import Link from "next/link";

import { Button } from "@/components/ui/button";
import { requireStaff } from "@/features/auth/staff";
import { formatWhen } from "@/features/orders/admin/date";
import { markStockAlertsHandled } from "@/features/stock-alerts/actions";
import { listPendingAlerts, type PendingAlert } from "@/features/stock-alerts/repository";

export const instant = false;

export const metadata = { title: "Avisos de reposición" };

/** Agrupa por camiseta y talle: así se ve cuánta gente espera cada uno. */
function group(alerts: PendingAlert[]) {
  const map = new Map<string, PendingAlert[]>();
  for (const a of alerts) {
    const key = `${a.productId}|${a.variantId}`;
    map.set(key, [...(map.get(key) ?? []), a]);
  }
  return [...map.values()].sort((a, b) => b.length - a.length);
}

export default async function AvisosPage() {
  await requireStaff();
  const groups = group(await listPendingAlerts());
  return (
    <>
      <Link href="/admin/stock" className="mb-4 inline-block font-semibold">
        ← Stock
      </Link>
      <h1 className="text-admin-h1 font-bold">Avisos de reposición</h1>
      <p className="mt-2 max-w-2xl text-muted">
        Personas que pidieron «Avisame cuando vuelva» en un talle agotado. Al reponer ese talle
        desde el producto, les llega un email automático (cuando los emails estén configurados). Si
        les avisás vos, marcalos como avisados.
      </p>
      {groups.length === 0 ? (
        <p className="mt-6 text-muted">Nadie está esperando un talle por ahora.</p>
      ) : (
        <ul className="mt-6 divide-y divide-border border-y border-border">
          {groups.map((alerts) => {
            const first = alerts[0]!;
            const emails = alerts.map((a) => a.email);
            return (
              <li key={`${first.productId}|${first.variantId}`} className="grid gap-2 py-4">
                <p className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                  <Link href={`/admin/productos/${first.productId}`} className="font-bold">
                    {first.productName}
                  </Link>
                  <span className="font-semibold">Talle {first.sizeLabel}</span>
                  <span className="text-admin-small text-muted">
                    {alerts.length} {alerts.length === 1 ? "persona" : "personas"}
                  </span>
                </p>
                <ul className="grid gap-0.5 text-admin-small">
                  {alerts.map((a) => (
                    <li key={a.id}>
                      <a href={`mailto:${a.email}`}>{a.email}</a>{" "}
                      <span className="text-muted">· {formatWhen(a.createdAtMs)}</span>
                    </li>
                  ))}
                </ul>
                <div className="flex flex-wrap items-center gap-3">
                  <a
                    href={`mailto:?bcc=${emails.map(encodeURIComponent).join(",")}&subject=${encodeURIComponent(
                      `Volvió el talle ${first.sizeLabel} de ${first.productName}`,
                    )}`}
                    className="font-semibold"
                  >
                    Escribirles a todos
                  </a>
                  <form action={markStockAlertsHandled}>
                    {alerts.map((a) => (
                      <input key={a.id} type="hidden" name="id" value={a.id} />
                    ))}
                    <Button type="submit" size="panel" variant="secundario">
                      Marcar como avisados
                    </Button>
                  </form>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
