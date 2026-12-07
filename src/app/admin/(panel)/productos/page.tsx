import Link from "next/link";

import { ButtonLink } from "@/components/ui/button";
import { requireStaff } from "@/features/auth/staff";
import { STATUS_LABELS } from "@/features/catalog/products/labels";
import { listProducts } from "@/features/catalog/products/repository";

export const instant = false;

export const metadata = { title: "Productos" };

const peso = new Intl.NumberFormat("es-AR", {
  style: "currency",
  currency: "ARS",
  maximumFractionDigits: 0,
});

export default async function ProductosPage() {
  await requireStaff();
  const products = await listProducts();
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-admin-h1 font-bold">Productos</h1>
        <ButtonLink href="/admin/productos/nuevo" size="panel">
          Nuevo producto
        </ButtonLink>
      </div>
      {products.length === 0 ? (
        <p className="mt-6 text-muted">Todavía no cargaste productos.</p>
      ) : (
        <ul className="mt-6 divide-y divide-border border-y border-border">
          {products.map((p) => (
            <li key={p.id}>
              <Link
                href={`/admin/productos/${p.id}`}
                className="grid min-h-16 gap-0.5 py-3 no-underline"
              >
                <span className="text-admin-body font-semibold">{p.name}</span>
                <span className="text-admin-small text-muted">
                  {[p.teamName, p.seasonLabel].filter(Boolean).join(" · ")}
                  {p.teamName || p.seasonLabel ? " — " : ""}
                  {peso.format(p.price)} · Stock {p.totalStock} · {STATUS_LABELS[p.status]}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
