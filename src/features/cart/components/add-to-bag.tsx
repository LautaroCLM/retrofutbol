"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import { Button, buttonClasses } from "@/components/ui/button";
import { SizeSelector } from "@/components/ui/size-selector";
import { StockAlertForm } from "@/features/stock-alerts/components/stock-alert-form";
import type { StoreSize } from "@/features/storefront/types";
import { cx } from "@/lib/cx";
import { formatPrice } from "@/lib/format";

import { useCart } from "../cart-store";

type Props = {
  productId: string;
  price: number;
  sizes: StoreSize[];
  turnstileSiteKey: string | null;
};

/** Elegir talle y sumar a la bolsa. Confirma en pantalla y avisa por lector de pantalla. */
export function AddToBag({ productId, price, sizes, turnstileSiteKey }: Props) {
  const cart = useCart();
  const [label, setLabel] = useState<string | null>(null);
  const [message, setMessage] = useState<string>("");
  const [added, setAdded] = useState(false);
  const block = useRef<HTMLDivElement>(null);
  const [offscreen, setOffscreen] = useState(false);

  const available = sizes.some((s) => s.stock > 0);

  // En el celular, cuando el bloque de compra sale de la pantalla aparece la barra fija.
  useEffect(() => {
    const el = block.current;
    if (!el) return;
    const observer = new IntersectionObserver(([entry]) => setOffscreen(!entry?.isIntersecting));
    observer.observe(el);
    return () => observer.disconnect();
  }, [available]);

  // La barra de compra reemplaza a la de navegación mientras se ve.
  useEffect(() => {
    const root = document.documentElement;
    if (offscreen) root.dataset.compra = "";
    else delete root.dataset.compra;
    return () => {
      delete root.dataset.compra;
    };
  }, [offscreen]);

  const soldOut = sizes
    .filter((s) => s.stock <= 0)
    .map((s) => ({ variantId: s.variantId, label: s.label }));
  const alertForm = (
    <StockAlertForm
      productId={productId}
      sizes={soldOut}
      turnstileSiteKey={turnstileSiteKey}
      defaultOpen={!available}
    />
  );

  if (!available) {
    return (
      <div className="grid gap-3">
        <p className="font-semibold text-muted">Agotada por ahora.</p>
        {alertForm}
      </div>
    );
  }

  const selected = sizes.find((s) => s.label === label) ?? null;

  function add() {
    if (!selected) {
      setMessage("Elegí un talle para continuar.");
      setAdded(false);
      return false;
    }
    const inBag = cart.items.find((i) => i.variantId === selected.variantId)?.quantity ?? 0;
    if (inBag >= selected.stock) {
      setMessage(`Ya tenés en la bolsa todo el stock de este talle (${selected.stock}).`);
      setAdded(false);
      return false;
    }
    cart.add({ productId, variantId: selected.variantId, quantity: 1 });
    setMessage(`Agregada: talle ${selected.label}.`);
    setAdded(true);
    return true;
  }

  /** Desde la barra: sin talle elegido, lleva al selector en lugar de fallar en silencio. */
  function addFromBar() {
    if (!add() && !selected) {
      block.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }

  return (
    <>
      <div ref={block} className="grid gap-3">
        <SizeSelector
          sizes={sizes.map((s) => ({ label: s.label, stock: s.stock }))}
          value={label}
          onChange={(value) => {
            setLabel(value);
            setMessage("");
            setAdded(false);
          }}
        />
        <Button onClick={add} full>
          Agregar a la bolsa
        </Button>
        <p role="status" className="min-h-5 text-sm font-semibold">
          {message}
        </p>
        {added ? (
          <Link href="/bolsa" className={buttonClasses({ variant: "secundario", full: true })}>
            Ver la bolsa ({cart.count})
          </Link>
        ) : null}
        {alertForm}
      </div>

      <div
        aria-hidden={!offscreen}
        inert={!offscreen}
        className={cx(
          "fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-[var(--z-overlay)] mx-auto max-w-md lg:hidden",
          "transition-[translate,opacity] duration-[var(--dur-base)] ease-out",
          offscreen
            ? "translate-y-0 opacity-100"
            : "pointer-events-none translate-y-[150%] opacity-0",
        )}
      >
        <div className="flex items-center gap-3 rounded-pill border border-border-subtle bg-tag/90 py-1.5 pr-1.5 pl-5 shadow-[0_12px_32px_-12px_rgb(0_0_0/0.3)] backdrop-blur-xl">
          <div className="min-w-0 flex-1 leading-tight">
            <p className="display text-lg whitespace-nowrap [font-variant-numeric:normal]">
              {formatPrice(selected?.priceOverride ?? price)}
            </p>
            <p className="truncate text-xs text-muted">
              {selected ? `Talle ${selected.label}` : "Elegí tu talle"}
            </p>
          </div>
          {added ? (
            <Link
              href="/bolsa"
              className="inline-flex h-12 items-center rounded-pill bg-ink px-6 font-semibold text-white no-underline active:scale-[.97]"
            >
              Ver la bolsa ({cart.count})
            </Link>
          ) : (
            <button
              type="button"
              onClick={addFromBar}
              className="inline-flex h-12 items-center rounded-pill bg-signature px-6 font-semibold text-black transition-[background-color,scale] duration-[var(--dur-fast)] ease-out active:scale-[.97]"
            >
              {selected ? "Agregar a la bolsa" : "Elegir talle"}
            </button>
          )}
        </div>
      </div>
    </>
  );
}
