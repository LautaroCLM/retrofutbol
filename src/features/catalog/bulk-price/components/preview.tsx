import { Button } from "@/components/ui/button";
import { formatPrice } from "@/lib/format";

import { applyBulkPrice } from "../actions";
import { planPrices } from "../plan";
import type { PriceTarget } from "../repository";

type Props = { targets: PriceTarget[]; percent: number; step: number };

/** Muestra antes y después de cada producto. Recién al confirmar se cambia algo. */
export function Preview({ targets, percent, step }: Props) {
  if (targets.length === 0)
    return <p className="mt-6 text-muted">No hay productos en ese alcance.</p>;
  return (
    <form action={applyBulkPrice} className="mt-8 grid gap-3">
      <h2 className="text-admin-h2 font-bold">
        Vista previa: {targets.length} {targets.length === 1 ? "producto" : "productos"}
      </h2>
      <input type="hidden" name="porcentaje" value={percent} />
      <input type="hidden" name="redondeo" value={step} />
      <ul className="divide-y divide-border border-y border-border">
        {targets.map((t) => (
          <li key={t.id} className="flex flex-wrap justify-between gap-2 py-2">
            <input type="hidden" name="item" value={`${t.id}:${t.price}`} />
            <span className="font-semibold">{t.name}</span>
            <span className="num-tab">
              <span className="text-muted">{formatPrice(t.price)} → </span>
              <strong>{formatPrice(planPrices(t, percent, step).price)}</strong>
            </span>
          </li>
        ))}
      </ul>
      <p className="text-admin-small text-muted">
        También se ajustan los precios por talle y el precio anterior de las ofertas. Los pedidos ya
        hechos no cambian.
      </p>
      <Button type="submit" size="panel" className="justify-self-start">
        Aplicar a {targets.length} {targets.length === 1 ? "producto" : "productos"}
      </Button>
    </form>
  );
}
