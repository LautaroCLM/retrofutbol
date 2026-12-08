import Link from "next/link";
import { notFound } from "next/navigation";

import { Button } from "@/components/ui/button";
import { requireStaff } from "@/features/auth/staff";
import { removeCollection } from "@/features/collections/actions";
import { productOptions } from "@/features/collections/admin";
import { CollectionForm } from "@/features/collections/components/collection-form";
import { getCollection } from "@/features/collections/repository";

export const instant = false;

export const metadata = { title: "Editar colección" };

export default async function ColeccionPage({ params }: { params: Promise<{ id: string }> }) {
  await requireStaff();
  const [collection, products] = await Promise.all([
    getCollection((await params).id),
    productOptions(),
  ]);
  if (!collection) notFound();
  return (
    <>
      <Link href="/admin/catalogo/colecciones" className="mb-4 inline-block font-semibold">
        ← Colecciones
      </Link>
      <h1 className="text-admin-h1 font-bold">{collection.name}</h1>
      <p className="mt-1 mb-6 text-admin-small text-muted">
        Dirección en la tienda:{" "}
        <Link href={`/colecciones/${collection.id}`} target="_blank">
          /colecciones/{collection.id}
        </Link>
      </p>
      <CollectionForm collection={collection} products={products} />
      <form action={removeCollection} className="mt-10 border-t border-border pt-6">
        <input type="hidden" name="id" value={collection.id} />
        <p className="mb-3 text-admin-small text-muted">
          Borrar la colección no borra las camisetas. Si solo querés ocultarla, destildá «Visible en
          la tienda».
        </p>
        <Button type="submit" size="panel" variant="secundario">
          Borrar colección
        </Button>
      </form>
    </>
  );
}
