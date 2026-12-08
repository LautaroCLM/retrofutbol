"use client";

import Link from "next/link";
import type { CSSProperties } from "react";

import { Icon } from "@/components/ui/icon";
import { useFavorites } from "@/features/favorites/favorites-store";

const iconLink =
  "relative inline-grid size-11 place-items-center rounded-pill transition-colors duration-[var(--dur-fast)] hover:bg-cream-200";

/** Corazón del encabezado: lleva a los favoritos y se rellena cuando hay alguno. */
export function FavoritesLink() {
  const { count } = useFavorites();
  return (
    <Link
      href="/favoritos"
      aria-label={
        count > 0 ? `Favoritos, ${count} ${count === 1 ? "guardada" : "guardadas"}` : "Favoritos"
      }
      className={iconLink}
      style={{ "--icono-relleno": count > 0 ? "currentColor" : "none" } as CSSProperties}
    >
      <Icon name="corazon" className={count > 0 ? "text-[#e11d48]" : undefined} />
    </Link>
  );
}
