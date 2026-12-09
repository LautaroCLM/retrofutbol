"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { Icon } from "@/components/ui/icon";
import { cx } from "@/lib/cx";

import { ADMIN_NAV, isActive } from "./nav-items";

/** Navegación lateral del panel (escritorio). */
export function AdminSidebarNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="Panel" className="grid gap-0.5">
      {ADMIN_NAV.map((item) => {
        const active = isActive(pathname, item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={cx(
              "flex h-10 items-center gap-3 rounded-chapa px-3 font-semibold no-underline",
              active ? "bg-selected text-cream-50" : "text-ink-100 hover:bg-cream-50/[.08]",
            )}
          >
            <Icon name={item.icon} />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}

/** Barra inferior del panel (celular): cuatro destinos frecuentes y "Más". */
export function AdminBottomNav() {
  const pathname = usePathname();
  const items = ADMIN_NAV.slice(0, 4);
  return (
    <nav
      aria-label="Panel"
      className="sobre-tinta sticky bottom-0 z-[var(--z-sticky)] grid grid-cols-5 bg-band text-on-band lg:hidden print:hidden"
    >
      {[...items, { href: "/admin/configuracion", label: "Más", icon: "menu" as const }].map(
        (item) => {
          const active = isActive(pathname, item.href) && item.label !== "Más";
          return (
            <Link
              key={item.label}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={cx(
                "grid justify-items-center gap-0.5 pt-2 pb-3 text-[11px] font-semibold no-underline",
                active
                  ? "text-cream-50 shadow-[inset_0_3px_0_var(--brand-signature)]"
                  : "text-ink-200",
              )}
            >
              <Icon name={item.icon} />
              {item.label}
            </Link>
          );
        },
      )}
    </nav>
  );
}
