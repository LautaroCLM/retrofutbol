import Link from "next/link";

import { Icon } from "@/components/ui/icon";
import { Plate } from "@/components/ui/plate";

import { BagLink } from "./bag-link";
import { FavoritesLink } from "./favorites-link";
import { MobileMenu } from "./mobile-menu";
import { STORE_NAV } from "./nav-links";

const iconLink =
  "relative inline-grid size-11 place-items-center rounded-pill transition-colors duration-[var(--dur-fast)] hover:bg-cream-200";

/** Barra blanca fija: logo, navegación al centro y accesos. */
export function StoreHeader() {
  return (
    <header className="cartel-scroll sticky top-0 z-[var(--z-sticky)] border-b border-border-subtle bg-tag/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[var(--container-max)] items-center gap-2 px-3 lg:gap-8 lg:px-8">
        <Plate />
        <nav aria-label="Principal" className="mx-auto hidden gap-8 lg:flex">
          {STORE_NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="relative py-2 font-semibold text-ink-700 no-underline transition-colors duration-[var(--dur-fast)] after:absolute after:inset-x-0 after:bottom-0.5 after:h-0.5 after:origin-left after:scale-x-0 after:rounded-full after:bg-signature after:transition-transform after:duration-[var(--dur-base)] after:ease-out hover:text-ink hover:after:scale-x-100"
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="ml-auto flex lg:ml-0">
          {/* En el celular, buscar y la bolsa viven en la barra inferior. */}
          <Link
            href="/catalogo?buscar=1"
            aria-label="Buscar"
            className={`${iconLink} max-lg:hidden`}
          >
            <Icon name="buscar" />
          </Link>
          <FavoritesLink />
          <span className="contents max-lg:hidden">
            <BagLink />
          </span>
          <MobileMenu />
        </div>
      </div>
    </header>
  );
}
