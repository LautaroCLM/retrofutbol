import Link from "next/link";
import { notFound } from "next/navigation";

import { requireStaff } from "@/features/auth/staff";
import { getTaxonomy } from "@/features/catalog/taxonomies/config";
import { TaxonomyForm } from "@/features/catalog/taxonomies/components/taxonomy-form";
import { initialValues } from "@/features/catalog/taxonomies/initial-values";
import { getItem, listItems } from "@/features/catalog/taxonomies/repository";

export const instant = false;

type Props = {
  params: Promise<{ kind: string }>;
  searchParams: Promise<{ editar?: string }>;
};

export default async function TaxonomyPage({ params, searchParams }: Props) {
  await requireStaff();
  const def = getTaxonomy((await params).kind);
  if (!def) notFound();

  const { editar } = await searchParams;
  const [items, editing] = await Promise.all([
    listItems(def),
    editar ? getItem(def, editar) : Promise.resolve(null),
  ]);
  const title = (item: Record<string, unknown>) => String(item[def.titleField]);
  const hidden = (item: Record<string, unknown>) => item.isActive === false;

  return (
    <>
      <Link href={def.back?.href ?? "/admin/catalogo"} className="text-admin-small font-semibold">
        ← {def.back?.label ?? "Catálogo"}
      </Link>
      <h1 className="mt-2 text-admin-h1 font-bold">{def.plural}</h1>

      <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start">
        <section aria-label={def.plural}>
          {items.length === 0 ? (
            <p className="text-muted">Todavía no cargaste {def.plural.toLowerCase()}.</p>
          ) : (
            <ul className="divide-y divide-border border-y border-border">
              {items.map((item) => (
                <li key={item.id}>
                  <Link
                    href={`/admin/catalogo/${def.kind}?editar=${encodeURIComponent(item.id)}`}
                    className="flex min-h-14 items-center justify-between gap-3 py-3 text-admin-body no-underline"
                  >
                    <span className="font-semibold">{title(item)}</span>
                    {hidden(item) ? (
                      <span className="text-admin-small text-muted">No visible</span>
                    ) : null}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section aria-label={editing ? "Editar" : "Agregar"} className="grid gap-4">
          <h2 className="text-admin-h2 font-bold">
            {editing ? `Editar ${def.singular}` : `Agregar ${def.singular}`}
          </h2>
          <TaxonomyForm
            key={editing?.id ?? "nuevo"}
            kind={def.kind}
            singular={def.singular}
            fields={def.fields}
            initial={initialValues(def, editing)}
            editingId={editing?.id}
          />
        </section>
      </div>
    </>
  );
}
