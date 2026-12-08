"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

import { buttonClasses } from "@/components/ui/button";
import { Price } from "@/components/ui/price";
import { formatPrice } from "@/lib/format";

import { getCartView } from "../actions";
import { FreeShippingBar } from "./free-shipping-bar";
import { useCart } from "../cart-store";
import type { CartView } from "../types";

const step =
  "grid size-11 place-items-center rounded-pill bg-tag text-lg font-bold shadow-[inset_0_0_0_1px_var(--border-control)] disabled:opacity-40";

export function BagView() {
  const cart = useCart();
  const [view, setView] = useState<CartView | null>(null);
  const key = useMemo(() => JSON.stringify(cart.items), [cart.items]);

  // Precios y stock se piden al servidor cada vez que cambia la bolsa.
  useEffect(() => {
    let cancelled = false;
    if (cart.items.length === 0) return;
    getCartView(JSON.parse(key)).then((next) => {
      if (!cancelled) setView(next);
    });
    return () => {
      cancelled = true;
    };
  }, [key, cart.items.length]);

  if (cart.items.length === 0) {
    return (
      <div className="grid justify-items-start gap-4 py-10">
        <h2 className="display text-display-sm">Tu bolsa está vacía</h2>
        <p className="text-muted">Sumá una camiseta para empezar.</p>
        <Link href="/catalogo" className={buttonClasses({})}>
          Ver el catálogo
        </Link>
      </div>
    );
  }
  if (!view)
    return (
      <p aria-busy="true" className="py-10 text-muted">
        Cargando tu bolsa…
      </p>
    );

  const blocked = view.lines.some((l) => l.state === "sold_out" || l.state === "unavailable");
  const adjusted = view.lines.some((l) => l.state === "reduced");

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start">
      <ul className="divide-y divide-border-subtle rounded-etiqueta border border-border-subtle bg-tag px-4">
        {view.lines.map((line) => (
          <li key={line.variantId} className="grid grid-cols-[5.5rem_1fr] gap-4 py-4">
            <div className="relative aspect-[4/5] overflow-hidden rounded-chapa bg-cream-200">
              {line.imageUrl ? (
                <Image
                  src={line.imageUrl}
                  alt={line.imageAlt}
                  fill
                  sizes="88px"
                  className="object-cover"
                />
              ) : null}
            </div>
            <div className="grid content-start gap-2">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="display text-display-xs normal-case">{line.name}</p>
                  {line.sizeLabel ? (
                    <p className="text-sm text-muted">Talle {line.sizeLabel}</p>
                  ) : null}
                </div>
                {line.state !== "unavailable" ? (
                  <Price
                    size="estante"
                    price={line.unitPrice}
                    compareAt={line.compareAt}
                    className="shrink-0"
                  />
                ) : null}
              </div>

              {line.state === "unavailable" || line.state === "sold_out" ? (
                <p role="alert" className="text-sm font-bold text-danger">
                  {line.state === "sold_out"
                    ? "Este talle se agotó."
                    : "Esta camiseta ya no está disponible."}
                </p>
              ) : (
                <div className="flex items-center gap-2">
                  <button
                    className={step}
                    aria-label={`Una menos de ${line.name}`}
                    onClick={() => cart.setQuantity(line.variantId, line.quantity - 1)}
                  >
                    −
                  </button>
                  <span className="num-tab min-w-8 text-center font-bold" aria-live="polite">
                    {line.quantity}
                  </span>
                  <button
                    className={step}
                    aria-label={`Una más de ${line.name}`}
                    disabled={line.quantity >= line.stock}
                    onClick={() => cart.setQuantity(line.variantId, line.quantity + 1)}
                  >
                    +
                  </button>
                  {line.state === "reduced" ? (
                    <span role="status" className="text-sm font-bold">
                      Quedan {line.stock}.
                    </span>
                  ) : null}
                </div>
              )}
              <button
                className="justify-self-start text-sm font-semibold underline"
                onClick={() => cart.remove(line.variantId)}
              >
                Quitar
              </button>
            </div>
          </li>
        ))}
      </ul>

      <aside
        aria-label="Resumen"
        className="grid gap-3 rounded-etiqueta border border-border-subtle bg-tag p-5 lg:sticky lg:top-20"
      >
        {view.freeShipping ? (
          <FreeShippingBar subtotal={view.subtotal} offer={view.freeShipping} />
        ) : null}
        <p className="flex items-baseline justify-between">
          <span className="font-semibold">Subtotal</span>
          <span className="display text-display-xs [font-variant-numeric:normal]">
            {formatPrice(view.subtotal)}
          </span>
        </p>
        <p className="text-sm text-muted">
          El envío y los descuentos se calculan al finalizar la compra.
        </p>
        {adjusted ? (
          <p role="status" className="text-sm font-bold">
            Ajustamos algunas cantidades al stock disponible.
          </p>
        ) : null}
        {blocked ? (
          <p role="alert" className="text-sm font-bold text-danger">
            Quitá lo que no está disponible para continuar.
          </p>
        ) : null}
        <Link
          href="/checkout"
          aria-disabled={blocked}
          className={`${buttonClasses({ full: true })} ${blocked ? "pointer-events-none opacity-50" : ""}`}
          tabIndex={blocked ? -1 : undefined}
        >
          Finalizar compra
        </Link>
        <Link href="/catalogo" className="text-center text-sm font-semibold">
          Seguir mirando
        </Link>
      </aside>
    </div>
  );
}
