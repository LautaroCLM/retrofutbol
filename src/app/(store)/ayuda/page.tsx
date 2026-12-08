import Link from "next/link";

import { pagesIn } from "@/features/pages/config";

export const metadata = { title: "Ayuda" };

export default function AyudaIndex() {
  return (
    <section className="mx-auto grid max-w-2xl gap-6 px-3 pt-8 pb-16">
      <h1 className="display text-display-lg">Ayuda</h1>
      <ul className="divide-y divide-border-subtle border-y border-border-subtle">
        {pagesIn("ayuda").map((p) => (
          <li key={p.slug}>
            <Link
              href={p.path}
              className="flex min-h-14 items-center py-3 font-semibold no-underline"
            >
              {p.title}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
