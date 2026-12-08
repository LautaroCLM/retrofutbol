import Link from "next/link";

import { Icon } from "@/components/ui/icon";
import { requireStaff } from "@/features/auth/staff";
import { TAXONOMIES } from "@/features/catalog/taxonomies/config";

export const instant = false;

export const metadata = { title: "Catálogo" };

export default async function CatalogoPage() {
  await requireStaff();
  return (
    <>
      <h1 className="text-admin-h1 font-bold">Catálogo</h1>
      <p className="mt-2 text-muted">
        Los datos que ordenan la tienda. Se cargan una vez y se usan en cada producto.
      </p>
      <ul className="mt-6 divide-y divide-border border-y border-border">
        {Object.values(TAXONOMIES).map((def) => (
          <li key={def.kind}>
            <Link
              href={`/admin/catalogo/${def.kind}`}
              className="flex min-h-14 items-center justify-between gap-3 py-3 text-admin-body font-semibold no-underline"
            >
              {def.plural}
              <Icon name="chevron-der" size="sm" />
            </Link>
          </li>
        ))}
        <li>
          <Link
            href="/admin/catalogo/guias"
            className="flex min-h-14 items-center justify-between gap-3 py-3 text-admin-body font-semibold no-underline"
          >
            Guías de talles
            <Icon name="chevron-der" size="sm" />
          </Link>
        </li>
        <li>
          <Link
            href="/admin/catalogo/colecciones"
            className="flex min-h-14 items-center justify-between gap-3 py-3 text-admin-body font-semibold no-underline"
          >
            Colecciones
            <Icon name="chevron-der" size="sm" />
          </Link>
        </li>
      </ul>
    </>
  );
}
