import { cx } from "@/lib/cx";

import type { StoreSize } from "../types";

/** Talles con su disponibilidad. La elección para comprar llega con el carrito (Etapa 3.5). */
export function SizeAvailability({ sizes }: { sizes: StoreSize[] }) {
  if (sizes.length === 0) return <p className="text-muted">Sin talles cargados.</p>;
  return (
    <ul className="grid grid-cols-4 gap-2" aria-label="Talles disponibles">
      {sizes.map((size) => {
        const soldOut = size.stock <= 0;
        return (
          <li
            key={size.sizeId}
            className={cx(
              "display relative grid h-12 place-items-center rounded-chapa border-2 normal-case",
              soldOut ? "border-ink-300 text-disabled line-through" : "border-ink bg-tag",
            )}
          >
            {size.label}
            <span className="sr-only">
              {soldOut ? " agotado" : size.stock === 1 ? " última unidad" : " disponible"}
            </span>
            {size.stock === 1 ? (
              <span
                aria-hidden="true"
                className="absolute -bottom-4 left-0 right-0 text-center text-[11px] font-bold normal-case"
              >
                Último
              </span>
            ) : null}
          </li>
        );
      })}
    </ul>
  );
}
