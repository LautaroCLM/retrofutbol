import type { Metadata } from "next";

import { NotFoundView } from "@/components/store/not-found-view";
import { StoreFooter } from "@/components/store/store-footer";
import { StoreHeader } from "@/components/store/store-header";

export const metadata: Metadata = { title: "Página no encontrada" };

/** Cualquier dirección que no existe: el mismo 404 de la tienda, con su encabezado y su pie. */
export default function NotFound() {
  return (
    <>
      <StoreHeader />
      <main className="min-h-[60dvh]">
        <NotFoundView />
      </main>
      <StoreFooter />
    </>
  );
}
