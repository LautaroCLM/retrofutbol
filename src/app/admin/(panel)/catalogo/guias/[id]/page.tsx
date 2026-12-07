import Link from "next/link";
import { notFound } from "next/navigation";

import { requireStaff } from "@/features/auth/staff";
import { ChartForm } from "@/features/catalog/size-charts/components/chart-form";
import { getSizeChart } from "@/features/catalog/size-charts/repository";
import { TAXONOMIES } from "@/features/catalog/taxonomies/config";
import { listItems } from "@/features/catalog/taxonomies/repository";

export const instant = false;

export const metadata = { title: "Editar guía de talles" };

export default async function GuiaPage({ params }: { params: Promise<{ id: string }> }) {
  await requireStaff();
  const [chart, sizes] = await Promise.all([
    getSizeChart((await params).id),
    listItems(TAXONOMIES.talles),
  ]);
  if (!chart) notFound();
  const initial: Record<string, string> = { name: chart.name, notes: chart.notes ?? "" };
  for (const r of chart.rows) {
    initial[`chest-${r.sizeId}`] = String(r.chestCm).replace(".", ",");
    initial[`length-${r.sizeId}`] = String(r.lengthCm).replace(".", ",");
  }
  return (
    <>
      <Link href="/admin/catalogo/guias" className="mb-4 inline-block font-semibold">
        ← Guías de talles
      </Link>
      <h1 className="mb-6 text-admin-h1 font-bold">{chart.name}</h1>
      <ChartForm
        id={chart.id}
        sizes={sizes.map((s) => ({ id: s.id, label: String(s.label) }))}
        initial={initial}
      />
    </>
  );
}
