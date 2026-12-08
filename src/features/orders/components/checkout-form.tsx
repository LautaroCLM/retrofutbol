"use client";

import Link from "next/link";
import { useActionState, useEffect, useMemo, useState } from "react";

import { Button, buttonClasses } from "@/components/ui/button";
import { controlClasses, Field } from "@/components/ui/field";
import { getCartView } from "@/features/cart/actions";
import { useCart } from "@/features/cart/cart-store";
import { formatPrice } from "@/lib/format";
import type { CartView } from "@/features/cart/types";

import { placeOrder, type PlaceOrderState } from "../actions";
import { computeTotals } from "../pricing";
import type { CheckoutOptions } from "../queries";
import { PAYMENT_LABELS, type PaymentMethod } from "../types";
import { TurnstileWidget } from "./turnstile-widget";
import { OrderSummary } from "./order-summary";

const INITIAL: PlaceOrderState = { error: null, fieldErrors: {}, stockChanged: false };
const card = "rounded-etiqueta border border-border-subtle bg-tag p-5";
// Flotado, el legend queda dentro de la tarjeta en vez de montado sobre el borde.
const legend = "display float-left mb-1 w-full text-lg";
const radioRow =
  "flex min-h-14 items-start gap-3 rounded-chapa border border-border-subtle bg-tag p-3 has-[:checked]:border-action has-[:checked]:bg-selected-soft";

export function CheckoutForm({
  options,
  turnstileSiteKey,
}: {
  options: CheckoutOptions;
  turnstileSiteKey: string | null;
}) {
  const cart = useCart();
  const [state, action, pending] = useActionState(placeOrder, INITIAL);
  const [requestId] = useState(() => crypto.randomUUID());
  const [view, setView] = useState<CartView | null>(null);
  const [shippingId, setShippingId] = useState(options.shippingMethods[0]?.id ?? "");
  const [payment, setPayment] = useState<PaymentMethod | "">("");
  const key = useMemo(() => JSON.stringify(cart.items), [cart.items]);
  const err = state.fieldErrors;

  useEffect(() => {
    let cancelled = false;
    if (cart.items.length === 0) return;
    getCartView(JSON.parse(key)).then((next) => !cancelled && setView(next));
    return () => {
      cancelled = true;
    };
  }, [key, cart.items.length]);

  const method = options.shippingMethods.find((m) => m.id === shippingId);
  const payments: PaymentMethod[] = [
    ...(options.bankTransferEnabled ? (["bank_transfer"] as const) : []),
    ...(method?.kind === "pickup" ? (["cash_on_pickup"] as const) : []),
  ];
  const chosen: PaymentMethod | null = payments.includes(payment as PaymentMethod)
    ? (payment as PaymentMethod)
    : (payments[0] ?? null);

  if (cart.items.length === 0) {
    return (
      <div className="grid justify-items-start gap-4 py-10">
        <p className="text-muted">Tu bolsa está vacía.</p>
        <Link href="/catalogo" className={buttonClasses({})}>
          Ver el catálogo
        </Link>
      </div>
    );
  }
  if (options.shippingMethods.length === 0 || payments.length === 0) {
    return (
      <p role="alert" className="py-10 font-semibold">
        La compra online todavía no está habilitada. Escribinos por WhatsApp o Instagram para pedir
        tu camiseta.
      </p>
    );
  }
  if (!view)
    return (
      <p aria-busy="true" className="py-10 text-muted">
        Cargando…
      </p>
    );

  const lines = view.lines.filter((l) => l.state === "ok" || l.state === "reduced");
  const totals = computeTotals(
    lines.reduce((n, l) => n + l.unitPrice * l.quantity, 0),
    method ?? { kind: "pickup", price: 0, freeOverAmount: null },
    chosen ?? "bank_transfer",
    options.transferDiscountPercent,
  );
  const outOfSync = view.lines.some((l) => l.state !== "ok");

  return (
    <form
      action={action}
      className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start"
      noValidate
    >
      <input type="hidden" name="requestId" value={requestId} />
      <input type="hidden" name="cart" value={key} />
      <input type="hidden" name="shippingMethodId" value={shippingId} />
      {/* Campo trampa para bots: fuera de la vista y del teclado. */}
      <div aria-hidden="true" className="absolute -left-[9999px]">
        <label>
          No completar
          <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <div className="grid gap-5">
        {state.error ? (
          <div
            role="alert"
            className="rounded-chapa bg-danger-soft px-3 py-2 font-semibold text-danger"
          >
            {state.error}
            {state.stockChanged ? (
              <>
                {" "}
                <Link href="/bolsa" className="underline">
                  Revisá tu bolsa
                </Link>
                .
              </>
            ) : null}
          </div>
        ) : null}
        {outOfSync ? (
          <p role="status" className="font-semibold">
            Algunas camisetas cambiaron de stock.{" "}
            <Link href="/bolsa" className="underline">
              Revisá tu bolsa
            </Link>{" "}
            antes de pagar.
          </p>
        ) : null}

        <fieldset className={`${card} grid gap-4`}>
          <legend className={legend}>1. Tus datos</legend>
          <Field label="Nombre y apellido" error={err.name}>
            {(p) => (
              <input {...p} name="name" autoComplete="name" required className={controlClasses()} />
            )}
          </Field>
          <Field label="Email" error={err.email}>
            {(p) => (
              <input
                {...p}
                name="email"
                type="email"
                autoComplete="email"
                inputMode="email"
                required
                className={controlClasses()}
              />
            )}
          </Field>
          <Field
            label="Teléfono"
            error={err.phone}
            hint="Con característica. Lo usamos solo para coordinar tu pedido."
          >
            {(p) => (
              <input
                {...p}
                name="phone"
                type="tel"
                autoComplete="tel"
                inputMode="tel"
                required
                className={controlClasses()}
              />
            )}
          </Field>
        </fieldset>

        <fieldset className={`${card} grid gap-3`}>
          <legend className={legend}>2. Entrega</legend>
          {options.shippingMethods.map((m) => (
            <label key={m.id} className={radioRow}>
              <input
                type="radio"
                name="shippingChoice"
                checked={shippingId === m.id}
                onChange={() => setShippingId(m.id)}
                className="mt-1 size-5 accent-[var(--action)]"
              />
              <span className="grid flex-1 gap-0.5">
                <span className="font-bold">{m.name}</span>
                {m.description ? <span className="text-sm text-muted">{m.description}</span> : null}
                {m.etaText ? <span className="text-sm text-muted">{m.etaText}</span> : null}
              </span>
              <span className="num-tab font-bold">
                {m.kind === "pickup" || m.price === 0 ? "Sin costo" : formatPrice(m.price)}
              </span>
            </label>
          ))}
          {method?.kind === "pickup" && options.pickupNote ? (
            <p className="text-sm text-muted">{options.pickupNote}</p>
          ) : null}
          {method?.kind === "shipping" ? (
            <div className="mt-2 grid gap-4">
              <Field label="Calle" error={err.street}>
                {(p) => (
                  <input
                    {...p}
                    name="street"
                    autoComplete="address-line1"
                    required
                    className={controlClasses()}
                  />
                )}
              </Field>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Número" error={err.number}>
                  {(p) => <input {...p} name="number" required className={controlClasses()} />}
                </Field>
                <Field label="Piso / depto" optional>
                  {(p) => <input {...p} name="floor" className={controlClasses()} />}
                </Field>
              </div>
              <Field label="Ciudad" error={err.city}>
                {(p) => (
                  <input
                    {...p}
                    name="city"
                    autoComplete="address-level2"
                    required
                    className={controlClasses()}
                  />
                )}
              </Field>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Provincia" error={err.province}>
                  {(p) => (
                    <input
                      {...p}
                      name="province"
                      autoComplete="address-level1"
                      required
                      className={controlClasses()}
                    />
                  )}
                </Field>
                <Field label="Código postal" error={err.postalCode}>
                  {(p) => (
                    <input
                      {...p}
                      name="postalCode"
                      autoComplete="postal-code"
                      inputMode="text"
                      required
                      className={controlClasses()}
                    />
                  )}
                </Field>
              </div>
            </div>
          ) : null}
        </fieldset>

        <fieldset className={`${card} grid gap-3`}>
          <legend className={legend}>3. Pago</legend>
          {payments.map((p) => (
            <label key={p} className={radioRow}>
              <input
                type="radio"
                name="paymentMethod"
                value={p}
                checked={chosen === p}
                onChange={() => setPayment(p)}
                className="mt-1 size-5 accent-[var(--action)]"
              />
              <span className="grid flex-1 gap-0.5">
                <span className="font-bold">{PAYMENT_LABELS[p]}</span>
                {p === "bank_transfer" ? (
                  <span className="text-sm text-muted">
                    Te mostramos los datos al confirmar el pedido.
                    {options.transferDiscountPercent > 0
                      ? ` ${options.transferDiscountPercent}% de descuento.`
                      : ""}
                  </span>
                ) : (
                  <span className="text-sm text-muted">Pagás cuando retirás tu pedido.</span>
                )}
              </span>
            </label>
          ))}
        </fieldset>

        <Field
          label="Notas para el pedido"
          optional
          hint="Aclaraciones para la entrega, por ejemplo."
        >
          {(p) => (
            <textarea
              {...p}
              name="notes"
              rows={3}
              maxLength={500}
              className={`${controlClasses()} h-auto py-2`}
            />
          )}
        </Field>

        {turnstileSiteKey ? (
          <TurnstileWidget siteKey={turnstileSiteKey} resetSignal={state} />
        ) : null}

        <Button type="submit" full disabled={pending || lines.length === 0 || chosen === null}>
          {pending ? "Creando tu pedido…" : "Confirmar pedido"}
        </Button>
        <p className="text-sm text-muted">
          Al confirmar reservamos tus camisetas. Tenés un tiempo limitado para pagar.
        </p>
      </div>

      <OrderSummary lines={lines} totals={totals} shippingLabel={method?.name ?? "Entrega"} />
    </form>
  );
}
