"use client";

import Link from "next/link";
import { useState } from "react";

import { Button, buttonClasses } from "@/components/ui/button";
import { SizeSelector } from "@/components/ui/size-selector";
import type { StoreSize } from "@/features/storefront/types";

import { useCart } from "../cart-store";

type Props = { productId: string; sizes: StoreSize[] };

/** Elegir talle y sumar a la bolsa. Confirma en pantalla y avisa por lector de pantalla. */
export function AddToBag({ productId, sizes }: Props) {
  const cart = useCart();
  const [label, setLabel] = useState<string | null>(null);
  const [message, setMessage] = useState<string>("");
  const [added, setAdded] = useState(false);

  if (sizes.length === 0 || sizes.every((s) => s.stock <= 0)) {
    return <p className="font-semibold text-muted">Agotada por ahora.</p>;
  }

  function add() {
    const size = sizes.find((s) => s.label === label);
    if (!size) {
      setMessage("Elegí un talle para continuar.");
      setAdded(false);
      return;
    }
    const inBag = cart.items.find((i) => i.variantId === size.variantId)?.quantity ?? 0;
    if (inBag >= size.stock) {
      setMessage(`Ya tenés en la bolsa todo el stock de este talle (${size.stock}).`);
      setAdded(false);
      return;
    }
    cart.add({ productId, variantId: size.variantId, quantity: 1 });
    setMessage(`Agregada: talle ${size.label}.`);
    setAdded(true);
  }

  return (
    <div className="grid gap-3">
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
    </div>
  );
}
