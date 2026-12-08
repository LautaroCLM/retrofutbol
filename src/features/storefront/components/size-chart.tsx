import { connection } from "next/server";

import { getSizeChart } from "@/features/catalog/size-charts/repository";

import type { StoreProduct } from "../types";

/** Medidas del molde de esta camiseta. Solo muestra los talles que el producto tiene. */
export async function SizeChartSection({ product }: { product: StoreProduct }) {
  if (!product.sizeChartId) return null;
  await connection();
  const chart = await getSizeChart(product.sizeChartId);
  if (!chart) return null;
  const rows = product.sizes.flatMap((size) => {
    const row = chart.rows.find((r) => r.sizeId === size.sizeId);
    return row ? [{ ...row, label: size.label }] : [];
  });
  if (rows.length === 0) return null;
  const cm = (n: number) => `${String(n).replace(".", ",")} cm`;

  return (
    <section className="mt-12 max-w-2xl" aria-labelledby="talles">
      <h2 id="talles" className="display text-display-sm">
        Guía de talles
      </h2>
      <table className="num-tab mt-3 w-full border-t border-border-subtle text-left">
        <thead>
          <tr className="text-sm text-muted">
            <th scope="col" className="py-2 font-semibold">
              Talle
            </th>
            <th scope="col" className="py-2 font-semibold">
              Ancho (axila a axila)
            </th>
            <th scope="col" className="py-2 font-semibold">
              Largo
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.sizeId} className="border-t border-border-subtle">
              <th scope="row" className="py-2">
                {r.label}
              </th>
              <td className="py-2">{cm(r.chestCm)}</td>
              <td className="py-2">{cm(r.lengthCm)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {chart.notes ? <p className="mt-2 text-muted">{chart.notes}</p> : null}
    </section>
  );
}
