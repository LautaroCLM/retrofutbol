import Link from "next/link";

import { requireStaff } from "@/features/auth/staff";
import { Preview } from "@/features/catalog/bulk-price/components/preview";
import { parsePercent, ROUNDING } from "@/features/catalog/bulk-price/plan";
import { listPriceTargets } from "@/features/catalog/bulk-price/repository";
import { TAXONOMIES } from "@/features/catalog/taxonomies/config";
import { listItems } from "@/features/catalog/taxonomies/repository";

export const instant = false;

export const metadata = { title: "Ajustar precios" };

type Props = {
  searchParams: Promise<{
    porcentaje?: string;
    redondeo?: string;
    alcance?: string;
    categoria?: string;
    p?: string | string[];
    aplicados?: string;
    omitidos?: string;
  }>;
};

const control =
  "h-[var(--field-height-admin)] rounded-chapa border border-border-control bg-tag px-2";

export default async function PreciosPage({ searchParams }: Props) {
  await requireStaff();
  const q = await searchParams;
  const [all, categories] = await Promise.all([
    listPriceTargets(),
    listItems(TAXONOMIES.categorias),
  ]);
  const percent = q.porcentaje === undefined ? null : parsePercent(q.porcentaje);
  const step = ROUNDING.find((r) => r === Number(q.redondeo)) ?? 100;
  const selected = new Set([q.p ?? []].flat());
  const scope = q.alcance === "categoria" || q.alcance === "seleccion" ? q.alcance : "todo";
  const targets = all.filter((t) =>
    scope === "categoria"
      ? t.categoryId === q.categoria
      : scope === "seleccion"
        ? selected.has(t.id)
        : true,
  );

  return (
    <>
      <Link href="/admin/productos" className="mb-4 inline-block font-semibold">
        ← Productos
      </Link>
      <h1 className="text-admin-h1 font-bold">Ajustar precios</h1>
      {q.aplicados ? (
        <p
          role="status"
          className="mt-4 rounded-chapa bg-success-soft px-3 py-2 font-semibold text-success"
        >
          Se actualizaron {Number(q.aplicados)} productos.
          {Number(q.omitidos) > 0
            ? ` ${Number(q.omitidos)} se saltearon porque su precio había cambiado.`
            : ""}
        </p>
      ) : null}

      <form className="mt-4 grid max-w-md gap-4">
        <label className="grid gap-1 font-semibold">
          Porcentaje
          <input
            name="porcentaje"
            inputMode="decimal"
            defaultValue={q.porcentaje}
            placeholder="10 para subir, -10 para bajar"
            className={control}
          />
        </label>
        {q.porcentaje !== undefined && percent === null ? (
          <p role="alert" className="font-semibold text-danger">
            Ingresá un porcentaje entre −90 y 500, distinto de cero.
          </p>
        ) : null}
        <label className="grid gap-1 font-semibold">
          Redondear a
          <select name="redondeo" defaultValue={step} className={control}>
            {ROUNDING.map((r) => (
              <option key={r} value={r}>
                {r === 1 ? "Sin redondeo" : `$ ${r}`}
              </option>
            ))}
          </select>
        </label>
        <fieldset className="grid gap-2">
          <legend className="mb-1 font-semibold">Alcance</legend>
          <label className="flex min-h-10 items-center gap-2">
            <input type="radio" name="alcance" value="todo" defaultChecked={scope === "todo"} />
            Todo el catálogo (sin archivados)
          </label>
          <label className="flex min-h-10 flex-wrap items-center gap-2">
            <input
              type="radio"
              name="alcance"
              value="categoria"
              defaultChecked={scope === "categoria"}
            />
            Una categoría
            <select
              name="categoria"
              defaultValue={q.categoria}
              aria-label="Categoría"
              className={control}
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {String(c.name)}
                </option>
              ))}
            </select>
          </label>
          <label className="flex min-h-10 items-center gap-2">
            <input
              type="radio"
              name="alcance"
              value="seleccion"
              defaultChecked={scope === "seleccion"}
            />
            Los que elija
          </label>
          <details open={scope === "seleccion"}>
            <summary className="cursor-pointer py-2">Elegir productos</summary>
            <ul className="max-h-64 overflow-y-auto border-y border-border">
              {all.map((t) => (
                <li key={t.id}>
                  <label className="flex min-h-10 items-center gap-2">
                    <input
                      type="checkbox"
                      name="p"
                      value={t.id}
                      defaultChecked={selected.has(t.id)}
                    />
                    {t.name}
                  </label>
                </li>
              ))}
            </ul>
          </details>
        </fieldset>
        <button
          type="submit"
          className="h-[var(--btn-height-admin)] justify-self-start rounded-chapa bg-cream-200 px-4 font-bold"
        >
          Ver vista previa
        </button>
      </form>

      {percent !== null ? <Preview targets={targets} percent={percent} step={step} /> : null}
    </>
  );
}
