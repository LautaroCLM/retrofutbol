import Link from "next/link";

import { Icon } from "@/components/ui/icon";
import { Plate } from "@/components/ui/plate";

import { MobileMenu } from "./mobile-menu";
import { STORE_NAV } from "./nav-links";

const iconLink =
  "relative inline-grid size-11 place-items-center rounded-chapa transition-colors duration-[var(--dur-fast)] hover:bg-cream-50/[.12]";

/** Cartel de tinta fijo arriba, con la placa esmaltada. La bolsa se conecta en la Etapa 3.5. */
export function StoreHeader() {
  return (
    <header className="sobre-tinta sticky top-0 z-[var(--z-sticky)] bg-band text-on-band">
      <div className="mx-auto flex h-16 max-w-[var(--container-max)] items-center gap-2 px-3 lg:gap-8 lg:px-8">
        <Plate />
        <nav aria-label="Principal" className="hidden gap-6 lg:flex">
          {STORE_NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="border-b-2 border-transparent py-2 font-semibold no-underline hover:border-signature"
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="ml-auto flex">
          <Link href="/catalogo" aria-label="Buscar" className={iconLink}>
            <Icon name="buscar" />
          </Link>
          <Link href="/bolsa" aria-label="Bolsa" className={iconLink}>
            <Icon name="bolsa" />
          </Link>
          <MobileMenu />
        </div>
      </div>
    </header>
  );
}
