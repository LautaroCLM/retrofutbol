import Link from "next/link";

import { requireStaff } from "@/features/auth/staff";
import { PAGE_DEFS } from "@/features/pages/config";
import { getPageStates } from "@/features/pages/repository";

export const instant = false;

export const metadata = { title: "Páginas" };

export default async function PaginasPage() {
  await requireStaff();
  const states = await getPageStates();
  return (
    <>
      <h1 className="text-admin-h1 font-bold">Páginas</h1>
      <p className="mt-2 text-muted">Textos de envíos, cambios, talles, términos y privacidad.</p>
      <ul className="mt-6 divide-y divide-border border-y border-border">
        {PAGE_DEFS.map((p) => {
          const state = states.get(p.slug);
          return (
            <li key={p.slug}>
              <Link
                href={`/admin/paginas/${p.slug}`}
                className="flex min-h-14 items-center justify-between gap-3 py-3 font-semibold no-underline"
              >
                {p.title}
                <span className="text-admin-small font-normal text-muted">
                  {state === undefined ? "Sin escribir" : state ? "Publicada" : "Borrador"}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </>
  );
}
