import { StatusBadge } from "@/components/ui/status-badge";
import { getPublicEnv } from "@/lib/env/public";
import { formatPrice } from "@/lib/format";

import { BADGE_FOR } from "../../status";
import { allowedTransitions } from "../../transitions";
import { PAYMENT_LABELS } from "../../types";
import { formatWhen } from "../date";
import type { OrderDetail } from "../queries";
import { customerWhatsappUrl, reviewRequestWhatsappUrl } from "../whatsapp";
import { NotesForm } from "./notes-form";
import { StatusActions } from "./status-actions";
import { StatusTimeline } from "./status-timeline";

const card = "grid gap-3 border-t border-border pt-5";

export function OrderDetailView({
  order,
  staffNames,
  locations = {},
}: {
  order: OrderDetail;
  staffNames: Record<string, string>;
  /** Dónde está guardada cada camiseta en el depósito, por producto. */
  locations?: Record<string, string>;
}) {
  const next = allowedTransitions(order.status, {
    paymentMethod: order.paymentMethod,
    shippingKind: order.shipping.kind,
  });
  const whatsapp = customerWhatsappUrl(order.contactPhone, order.number);
  const askReview =
    order.status === "delivered" && order.accessToken
      ? reviewRequestWhatsappUrl(
          order.contactPhone,
          order.contactName,
          `${getPublicEnv().NEXT_PUBLIC_SITE_URL}/pedido/${order.accessToken}#opinion`,
        )
      : null;
  const a = order.address;

  return (
    <div className="grid gap-6">
      <header className="grid gap-2">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="num-tab text-admin-h1 font-bold">{order.number}</h1>
          <StatusBadge status={BADGE_FOR[order.status]} />
        </div>
        <p className="text-muted">
          Creado el {formatWhen(order.createdAtMs)}
          {order.status === "pending_payment" && order.expiresAtMs
            ? ` · Reservado hasta el ${formatWhen(order.expiresAtMs)}`
            : ""}
        </p>
      </header>

      <section aria-labelledby="accion" className={card}>
        <h2 id="accion" className="text-admin-h2 font-bold">
          Acción
        </h2>
        <StatusActions key={order.status} orderId={order.id} next={next} />
      </section>

      <section aria-labelledby="items" className={card}>
        <h2 id="items" className="text-admin-h2 font-bold">
          Productos
        </h2>
        <ul className="divide-y divide-border">
          {order.items.map((i) => (
            <li key={i.variantId} className="flex justify-between gap-3 py-2">
              <span>
                {i.quantity} × {i.productName}
                {i.variantLabel ? ` (${i.variantLabel})` : ""}
                {locations[i.productId] ? (
                  <span className="block text-admin-small text-muted">
                    Ubicación: {locations[i.productId]}
                  </span>
                ) : null}
              </span>
              <span className="num-tab shrink-0">{formatPrice(i.lineTotal)}</span>
            </li>
          ))}
        </ul>
        <dl className="num-tab grid grid-cols-[1fr_auto] gap-y-1">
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
        <p className="text-muted">Pago: {PAYMENT_LABELS[order.paymentMethod]}</p>
      </section>

      <section aria-labelledby="cliente" className={card}>
        <h2 id="cliente" className="text-admin-h2 font-bold">
          Cliente y entrega
        </h2>
        <p>
          <strong>{order.contactName}</strong>
          <br />
          <a href={`mailto:${order.contactEmail}`}>{order.contactEmail}</a>
          <br />
          {order.contactPhone}
        </p>
        {whatsapp ? (
          <a
            href={whatsapp}
            target="_blank"
            rel="noopener noreferrer"
            className="font-bold underline"
          >
            Escribirle por WhatsApp
          </a>
        ) : null}
        {askReview ? (
          <a
            href={askReview}
            target="_blank"
            rel="noopener noreferrer"
            className="font-bold underline"
          >
            Pedir opinión por WhatsApp
          </a>
        ) : null}
        <p>
          {order.shipping.name}
          {a
            ? ` — ${a.street} ${a.number}${a.floor ? `, ${a.floor}` : ""} · ${a.city}, ${a.province} (${a.postalCode})`
            : ""}
        </p>
        {order.customerNotes ? <p>Nota del cliente: {order.customerNotes}</p> : null}
        {order.trackingCode || order.carrier || order.trackingUrl ? (
          <p>
            Seguimiento: {[order.carrier, order.trackingCode].filter(Boolean).join(" · ")}
            {order.trackingUrl ? (
              <>
                {" "}
                <a
                  href={order.trackingUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline"
                >
                  Ver
                </a>
              </>
            ) : null}
          </p>
        ) : null}
      </section>

      <section aria-labelledby="historial" className={card}>
        <h2 id="historial" className="text-admin-h2 font-bold">
          Historial
        </h2>
        <StatusTimeline history={order.history} staffNames={staffNames} />
      </section>

      <section className={card}>
        <NotesForm orderId={order.id} notes={order.internalNotes} />
      </section>
    </div>
  );
}
