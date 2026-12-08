import { formatPrice } from "@/lib/format";

import type { CartLineView } from "@/features/cart/types";

type Props = {
  lines: CartLineView[];
  totals: { subtotal: number; discountTotal: number; shippingTotal: number; total: number };
  shippingLabel: string;
};

/** Resumen del pedido con el total estimado. El valor que se cobra lo calcula el servidor. */
export function OrderSummary({ lines, totals, shippingLabel }: Props) {
  return (
    <aside
      aria-label="Resumen del pedido"
      className="grid gap-3 rounded-etiqueta border border-border-subtle bg-tag p-5 lg:sticky lg:top-20"
    >
      <h2 className="display text-display-xs">Tu pedido</h2>
      <ul className="grid gap-2 text-sm">
        {lines.map((l) => (
          <li key={l.variantId} className="flex justify-between gap-3">
            <span>
              {l.quantity} × {l.name}
              {l.sizeLabel ? ` (${l.sizeLabel})` : ""}
            </span>
            <span className="num-tab shrink-0">{formatPrice(l.unitPrice * l.quantity)}</span>
          </li>
        ))}
      </ul>
      <dl className="num-tab grid grid-cols-[1fr_auto] gap-y-1 border-t border-border-subtle pt-3 text-sm">
        <dt>Subtotal</dt>
        <dd>{formatPrice(totals.subtotal)}</dd>
        {totals.discountTotal > 0 ? (
          <>
            <dt>Descuento por transferencia</dt>
            <dd>−{formatPrice(totals.discountTotal)}</dd>
          </>
        ) : null}
        <dt>{shippingLabel}</dt>
        <dd>{totals.shippingTotal === 0 ? "Sin costo" : formatPrice(totals.shippingTotal)}</dd>
      </dl>
      <p className="flex items-baseline justify-between border-t border-border-subtle pt-3">
        <span className="font-bold">Total</span>
        <span className="display text-display-sm [font-variant-numeric:normal]">
          {formatPrice(totals.total)}
        </span>
      </p>
    </aside>
  );
}
