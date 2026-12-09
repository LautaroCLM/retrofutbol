import type { Metadata } from "next";

import { FavoritesView } from "@/features/favorites/components/favorites-view";

export const metadata: Metadata = { title: "Favoritos", robots: { index: false } };

export default function FavoritosPage() {
  return (
    <div className="cascada mx-auto max-w-[var(--container-max)] px-3 pb-16 lg:px-8">
      <h1 className="display py-6 text-display-lg">Favoritos</h1>
      <FavoritesView />
    </div>
  );
}
