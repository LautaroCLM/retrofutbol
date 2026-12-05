import Link from "next/link";

import { Plate } from "@/components/ui/plate";

import { FOOTER_GROUPS } from "./nav-links";

/** Pie de tinta. El Botón de arrepentimiento es obligatorio (Res. SCI 424/2020) y se implementa en 3.8. */
export function StoreFooter() {
  return (
    <footer className="sobre-tinta bg-band pt-12 pb-8 text-on-band">
      <div className="mx-auto max-w-[var(--container-max)] px-4 lg:px-8">
        <div className="grid gap-8 md:grid-cols-[2fr_1fr_1fr_1fr]">
          <div>
            <Plate />
            <p className="mt-4 max-w-[32ch] text-sm text-ink-200">
              Camisetas retro de clubes y selecciones.
            </p>
          </div>
          {FOOTER_GROUPS.map((group) => (
            <div key={group.title}>
              <h2 className="mb-3 text-sm font-bold text-signature">{group.title}</h2>
              <ul>
                {group.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="inline-block py-1.5 text-sm no-underline hover:underline"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <Link
          href="/arrepentimiento"
          className="mt-8 inline-flex rounded-chapa border-2 border-cream-50 px-3 py-2 text-sm font-bold no-underline"
        >
          Botón de arrepentimiento
        </Link>
      </div>
    </footer>
  );
}
