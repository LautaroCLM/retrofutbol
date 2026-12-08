"use client";

import type { CSSProperties } from "react";

import { Icon } from "@/components/ui/icon";
import { cx } from "@/lib/cx";

import { useFavorites } from "../favorites-store";

type Props = { productId: string; productName: string; className?: string };

/** Corazón para guardar una camiseta. Se guarda en el teléfono: no hace falta cuenta. */
export function FavoriteButton({ productId, productName, className }: Props) {
  const favorites = useFavorites();
  const saved = favorites.has(productId);
  return (
    <button
      type="button"
      onClick={() => favorites.toggle(productId)}
      aria-pressed={saved}
      aria-label={`Guardar ${productName} en favoritos`}
      className={cx(
        "grid size-10 place-items-center rounded-pill bg-tag/90 shadow-[0_4px_12px_-4px_rgb(0_0_0/0.25)] backdrop-blur",
        "transition-[scale,color] duration-[var(--dur-fast)] ease-out active:scale-90",
        saved ? "text-[#e11d48]" : "text-ink hover:text-[#e11d48]",
        className,
      )}
      style={{ "--icono-relleno": saved ? "currentColor" : "none" } as CSSProperties}
    >
      <Icon name="corazon" size="sm" className={cx(saved && "pop")} key={String(saved)} />
    </button>
  );
}
