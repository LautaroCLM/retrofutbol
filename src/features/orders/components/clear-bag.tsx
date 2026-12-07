"use client";

import { useEffect } from "react";

import { useCart } from "@/features/cart/cart-store";

/** Vacía la bolsa del navegador cuando el pedido ya se creó. No pinta nada. */
export function ClearBag() {
  const { clear } = useCart();
  useEffect(() => {
    clear();
    // Solo al montar: la confirmación se abre una vez por pedido.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return null;
}
