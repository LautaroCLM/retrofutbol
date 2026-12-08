import Link from "next/link";

import { Plate } from "@/components/ui/plate";
import { INSTAGRAM, WHATSAPP } from "@/lib/social";

import { SocialButton } from "./social-button";
import { FOOTER_GROUPS } from "./nav-links";

/** Pie claro. El Botón de arrepentimiento es obligatorio (Res. SCI 424/2020). */
export function StoreFooter() {
  return (
    <footer className="border-t border-border-subtle bg-cream-200 pt-12 pb-32 lg:pb-8">
      <div className="mx-auto max-w-[var(--container-max)] px-4 lg:px-8">
        <div className="grid gap-8 md:grid-cols-[2fr_1fr_1fr_1fr]">
          <div>
            <Plate />
            <p className="mt-4 max-w-[32ch] text-sm text-muted">
              Camisetas retro de clubes y selecciones.
            </p>
            <div className="mt-5">
              <h2 className="mb-2 text-sm font-bold">Seguinos y escribinos</h2>
              <ul className="grid gap-2">
                {[
                  { red: "instagram" as const, href: INSTAGRAM.url, text: INSTAGRAM.handle },
                  { red: "whatsapp" as const, href: WHATSAPP.url, text: WHATSAPP.display },
                ].map((r) => (
                  <li key={r.red} className="flex items-center gap-3">
                    <SocialButton red={r.red} />
                    <a
                      href={r.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm font-semibold text-ink no-underline hover:underline"
                    >
                      {r.text}
                    </a>
                  </li>
                ))}
              </ul>
              <a
                href={WHATSAPP.catalogUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 inline-block text-sm text-muted underline hover:text-ink"
              >
                Ver el catálogo en WhatsApp
              </a>
            </div>
          </div>
          {FOOTER_GROUPS.map((group) => (
            <div key={group.title}>
              <h2 className="mb-3 text-sm font-bold">{group.title}</h2>
              <ul>
                {group.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="inline-block py-1.5 text-sm text-muted no-underline hover:text-ink"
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
          className="mt-8 inline-flex rounded-pill border border-border-control px-4 py-2 text-sm font-bold no-underline"
        >
          Botón de arrepentimiento
        </Link>
      </div>
    </footer>
  );
}
