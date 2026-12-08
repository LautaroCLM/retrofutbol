"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";

import { Icon, type IconName } from "@/components/ui/icon";
import { useCart } from "@/features/cart/cart-store";
import { cx } from "@/lib/cx";

type Tab = { href: string; label: string; icon: IconName; active: (path: string) => boolean };

const TABS: Tab[] = [
  { href: "/", label: "Inicio", icon: "inicio", active: (p) => p === "/" },
  {
    href: "/catalogo",
    label: "Catálogo",
    icon: "camiseta",
    active: (p) => p.startsWith("/catalogo"),
  },
  { href: "/catalogo?buscar=1", label: "Buscar", icon: "buscar", active: () => false },
  { href: "/pedido", label: "Seguir mi pedido", icon: "pedidos", active: (p) => p === "/pedido" },
  { href: "/bolsa", label: "Bolsa", icon: "bolsa", active: (p) => p === "/bolsa" },
];

/** Barra flotante de navegación en el celular. No aparece en el checkout para no distraer. */
export function TabBar() {
  const path = usePathname();
  const searching = useSearchParams().get("buscar") === "1";
  const { count } = useCart();
  if (path.startsWith("/checkout")) return null;

  return (
    <nav
      aria-label="Accesos rápidos"
      className={cx(
        "entrada fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-[var(--z-overlay)] mx-auto max-w-md lg:hidden",
        // En la ficha, mientras se ve la barra de compra, esta se esconde hacia abajo.
        "transition-[translate,opacity] duration-[var(--dur-base)] ease-out",
        "[html[data-compra]_&]:pointer-events-none [html[data-compra]_&]:translate-y-[150%] [html[data-compra]_&]:opacity-0",
      )}
      style={{ "--subir-desde": "24px", "--orden": 3 } as React.CSSProperties}
    >
      <ul className="flex items-center justify-between rounded-pill border border-border-subtle bg-tag/90 p-1.5 shadow-[0_12px_32px_-12px_rgb(0_0_0/0.3)] backdrop-blur-xl">
        {TABS.map((tab) => {
          const isSearch = tab.icon === "buscar";
          const current = isSearch ? searching : tab.active(path) && !searching;
          const badge = tab.icon === "bolsa" && count > 0 ? count : null;
          return (
            <li key={tab.href} className="flex-1">
              <Link
                href={tab.href}
                aria-label={
                  badge ? `${tab.label}, ${badge} ${badge === 1 ? "prenda" : "prendas"}` : tab.label
                }
                aria-current={current ? "page" : undefined}
                className={cx(
                  "relative mx-auto grid h-12 w-full max-w-16 place-items-center rounded-pill no-underline",
                  "transition-[background-color,color,scale] duration-[var(--dur-fast)] ease-out active:scale-90",
                  current ? "bg-cream-200 text-ink" : "text-ink-700",
                )}
              >
                <Icon name={tab.icon} />
                {badge ? (
                  <span
                    key={badge}
                    aria-hidden="true"
                    className="pop num-tab absolute top-1.5 right-2 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-signature px-1 text-[11px] leading-none font-bold text-ink ring-2 ring-tag"
                  >
                    {badge}
                  </span>
                ) : null}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
