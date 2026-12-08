import "server-only";

import { listProducts } from "@/features/catalog/products/repository";

/** Camisetas para elegir en el formulario, publicadas primero y por nombre. */
export async function productOptions() {
  const rows = await listProducts();
  return rows
    .filter((p) => p.status !== "archived")
    .map((p) => ({
      id: p.id,
      name: p.name,
      detail: [p.teamName, p.seasonLabel].filter(Boolean).join(" · "),
      published: p.status === "published",
    }))
    .sort(
      (a, b) => Number(b.published) - Number(a.published) || a.name.localeCompare(b.name, "es"),
    );
}
