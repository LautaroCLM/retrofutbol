import type { ReactNode } from "react";

import { StatusBadge } from "@/components/ui/status-badge";
import { formatPrice } from "@/lib/format";

import type { BankDetails, OrderView } from "../queries";
import { BADGE_FOR } from "../status";
import { PAYMENT_LABELS } from "../types";
import { ClearBag } from "./clear-bag";
import { CopyButton } from "./copy-button";

const when = new Intl.DateTimeFormat("es-AR", {
  dateStyle: "full",
  timeStyle: "short",
  hourCycle: "h23",
  timeZone: "America/Argentina/Buenos_Aires",
});

type Props = {
  order: OrderView;
  bank: BankDetails | null;
  whatsapp: string | null;
  pickupNote: string | null;
  /** Bloque de opiniones, cuando el pedido ya se entregó. */
  reviews?: ReactNode;
};

export function OrderConfirmation({ order, bank, whatsapp, pickupNote, reviews }: Props) {
  const awaitingTransfer =
    order.status === "pending_payment" && order.paymentMethod === "bank_transfer";
  const proof = whatsapp
    ? `https://wa.me/${whatsapp}?text=${encodeURIComponent(`Hola! Te mando el comprobante del pedido ${order.number}.`)}`
    : null;

  return (
    <div className="cascada mx-auto grid max-w-2xl gap-8 px-3 pt-6 pb-16">
      <ClearBag />
      <header className="grid gap-3">
        <p className="text-sm font-semibold text-muted">Pedido</p>
        <h1 className="display text-display-lg">{order.number}</h1>
        <div>
          <StatusBadge status={BADGE_FOR[order.status]} />
        </div>
        <p>
          Gracias, {order.contactName}. Guardá este link: es la única forma de ver el estado de tu
          pedido.
        </p>
      </header>

      {reviews}

      {awaitingTransfer ? (
        <section
          aria-labelledby="pago"
          className="grid gap-3 rounded-etiqueta border border-border-subtle bg-tag p-5"
        >
          <h2 id="pago" className="display text-display-xs">
            Cómo pagar
          </h2>
          {bank ? (
            <>
              <p>
                Transferí <strong className="num-tab">{formatPrice(order.total)}</strong>
                {order.expiresAtMs ? (
                  <>
                    {" "}
                    antes del <strong>{when.format(order.expiresAtMs)}</strong>
                  </>
                ) : null}
                hs. Pasado ese momento, liberamos las camisetas.
              </p>
              <dl className="grid gap-2">
                <Row label="Alias" value={bank.alias} copy />
                <Row label="CBU" value={bank.cbu} copy />
                <Row label="Titular" value={bank.holder} />
                {bank.bank ? <Row label="Banco" value={bank.bank} /> : null}
                {bank.cuit ? <Row label="CUIT" value={bank.cuit} /> : null}
              </dl>
            </>
          ) : (
            <p>Te vamos a escribir con los datos para transferir.</p>
          )}
          {proof ? (
            <a
              href={proof}
              className="font-bold underline"
              target="_blank"
              rel="noopener noreferrer"
            >
              Enviar el comprobante por WhatsApp
            </a>
          ) : null}
        </section>
      ) : null}

      {order.paymentMethod === "cash_on_pickup" && order.status === "pending_payment" ? (
        <section className="rounded-etiqueta border border-border-subtle bg-tag p-5">
          <h2 className="display text-display-xs">Cómo retirar</h2>
          <p className="mt-2">
            Pagás en efectivo cuando retirás.{pickupNote ? ` ${pickupNote}` : ""}
          </p>
          {order.expiresAtMs ? (
            <p className="mt-2">Reservamos tu pedido hasta el {when.format(order.expiresAtMs)}.</p>
          ) : null}
        </section>
      ) : null}

      <section aria-labelledby="detalle">
        <h2 id="detalle" className="display text-display-xs">
          Detalle
        </h2>
        <ul className="mt-3 divide-y divide-border-subtle border-y border-border-subtle">
          {order.items.map((i) => (
            <li key={i.variantId} className="flex justify-between gap-3 py-3">
              <span>
                {i.quantity} × {i.productName}
                {i.variantLabel ? ` (${i.variantLabel})` : ""}
              </span>
              <span className="num-tab shrink-0">{formatPrice(i.lineTotal)}</span>
            </li>
          ))}
        </ul>
        <dl className="num-tab mt-3 grid grid-cols-[1fr_auto] gap-y-1">
          <dt>Subtotal</dt>
          <dd>{formatPrice(order.subtotal)}</dd>
          {order.discountTotal > 0 ? (
            <>
              <dt>Descuento</dt>
              <dd>−{formatPrice(order.discountTotal)}</dd>
            </>
          ) : null}
          <dt>{order.shipping.name}</dt>
          <dd>{order.shippingTotal === 0 ? "Sin costo" : formatPrice(order.shippingTotal)}</dd>
          <dt className="font-bold">Total</dt>
          <dd className="font-bold">{formatPrice(order.total)}</dd>
        </dl>
        <p className="mt-3 text-sm text-muted">Pago: {PAYMENT_LABELS[order.paymentMethod]}.</p>
      </section>

      {order.address ? (
        <section aria-labelledby="entrega">
          <h2 id="entrega" className="display text-display-xs">
            Entrega
          </h2>
          <p className="mt-2">
            {order.address.street} {order.address.number}
            {order.address.floor ? `, ${order.address.floor}` : ""} · {order.address.city},{" "}
            {order.address.province} ({order.address.postalCode})
          </p>
          {order.shipping.etaText ? <p className="text-muted">{order.shipping.etaText}</p> : null}
        </section>
      ) : null}
    </div>
  );
}

function Row({ label, value, copy }: { label: string; value: string; copy?: boolean }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <div>
        <dt className="text-sm text-muted">{label}</dt>
        <dd className="num-tab font-bold break-all">{value}</dd>
      </div>
      {copy ? <CopyButton value={value} label={label} /> : null}
    </div>
  );
}
