import Link from "next/link";

import { requireStaff } from "@/features/auth/staff";
import { ChartForm } from "@/features/catalog/size-charts/components/chart-form";
import { listSizeCharts } from "@/features/catalog/size-charts/repository";
import { TAXONOMIES } from "@/features/catalog/taxonomies/config";
import { listItems } from "@/features/catalog/taxonomies/repository";

export const instant = false;

export const metadata = { title: "Guías de talles" };

export default async function GuiasPage() {
  await requireStaff();
  const [charts, sizes] = await Promise.all([listSizeCharts(), listItems(TAXONOMIES.talles)]);
  return (
    <>
      <Link href="/admin/catalogo" className="mb-4 inline-block font-semibold">
        ← Catálogo
      </Link>
      <h1 className="text-admin-h1 font-bold">Guías de talles</h1>
      <p className="mt-2 text-muted">
        Una guía por molde. Después se elige en cada producto y se muestra en su ficha.
      </p>
      {charts.length > 0 ? (
        <ul className="mt-6 divide-y divide-border border-y border-border">
          {charts.map((c) => (
            <li key={c.id}>
              <Link
                href={`/admin/catalogo/guias/${c.id}`}
                className="flex min-h-14 items-center py-3 font-semibold no-underline"
              >
                {c.name}
              </Link>
            </li>
          ))}
        </ul>
      ) : null}
      <h2 className="mt-8 mb-3 text-admin-h2 font-bold">Nueva guía</h2>
      {sizes.length === 0 ? (
        <p className="text-muted">Primero cargá los talles en Catálogo → Talles.</p>
      ) : (
        <ChartForm
          id={null}
          sizes={sizes.map((s) => ({ id: s.id, label: String(s.label) }))}
          initial={{}}
        />
      )}
    </>
  );
}
