import Link from "next/link";

import { requireStaff } from "@/features/auth/staff";
import { productOptions } from "@/features/collections/admin";
import { CollectionForm } from "@/features/collections/components/collection-form";
import { listCollections } from "@/features/collections/repository";

export const instant = false;

export const metadata = { title: "Colecciones" };

export default async function ColeccionesPage() {
  await requireStaff();
  const [collections, products] = await Promise.all([listCollections(), productOptions()]);
  return (
    <>
      <Link href="/admin/catalogo" className="mb-4 inline-block font-semibold">
        ← Catálogo
      </Link>
      <h1 className="text-admin-h1 font-bold">Colecciones</h1>
      <p className="mt-2 max-w-2xl text-muted">
        Grupos de camisetas armados a mano, como «México 86» o «Los 90 en Argentina». Las visibles
        aparecen en el inicio y cada una tiene su página para compartir en Instagram.
      </p>
      {collections.length > 0 ? (
        <ul className="mt-6 divide-y divide-border border-y border-border">
          {collections.map((c) => (
            <li key={c.id}>
              <Link
                href={`/admin/catalogo/colecciones/${c.id}`}
                className="flex min-h-14 flex-wrap items-center gap-x-3 py-3 no-underline"
              >
                <span className="font-semibold">{c.name}</span>
                <span className="text-admin-small text-muted">
                  {c.productIds.length} {c.productIds.length === 1 ? "camiseta" : "camisetas"}
                  {c.isActive ? "" : " · Oculta"}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      ) : null}
      <h2 className="mt-8 mb-3 text-admin-h2 font-bold">Nueva colección</h2>
      {products.length === 0 ? (
        <p className="text-muted">Primero cargá camisetas en Productos.</p>
      ) : (
        <CollectionForm collection={null} products={products} />
      )}
    </>
  );
}
