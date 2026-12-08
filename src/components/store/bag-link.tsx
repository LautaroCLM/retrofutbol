"use client";

import Link from "next/link";

import { Icon } from "@/components/ui/icon";
import { useCart } from "@/features/cart/cart-store";

const iconLink =
  "relative inline-grid size-11 place-items-center rounded-pill transition-colors duration-[var(--dur-fast)] hover:bg-cream-200";

/** Ícono de la bolsa con la cantidad de prendas. */
export function BagLink() {
  const { count } = useCart();
  return (
    <Link
      href="/bolsa"
      aria-label={count > 0 ? `Bolsa, ${count} ${count === 1 ? "prenda" : "prendas"}` : "Bolsa"}
      className={iconLink}
    >
      <Icon name="bolsa" />
      {count > 0 ? (
        <span
          key={count}
          aria-hidden="true"
          className="pop num-tab absolute top-1 right-0.5 grid min-w-5 place-items-center rounded-full bg-signature px-1 text-[12px] leading-5 font-bold text-ink"
        >
          {count}
        </span>
      ) : null}
    </Link>
  );
}
