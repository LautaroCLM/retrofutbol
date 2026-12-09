import Image from "next/image";
import Link from "next/link";

import { Icon } from "@/components/ui/icon";

import { decadeTitle } from "../format";
import type { StoreImage } from "../types";

type EraCardProps = { decade: number; count: number; cover: StoreImage | undefined };

/**
 * Tarjeta de época en una fila compacta: una miniatura de una camiseta de esa década, el rango
 * de años y cuántas hay. Chica a propósito: entran varias sin bajar y una foto floja no se nota.
 */
export function EraCard({ decade, count, cover }: EraCardProps) {
  return (
    <Link
      href={`/catalogo?epoca=${decade}`}
      className="group flex items-center gap-3 rounded-panel border border-border-subtle bg-tag p-2.5 pr-4 no-underline elevar sm:gap-4"
    >
      <div className="relative size-18 shrink-0 overflow-hidden rounded-etiqueta bg-cream-200 lg:size-20">
        {cover ? (
          <Image
            src={cover.url}
            alt=""
            fill
            sizes="80px"
            className="object-cover transition-transform duration-500 ease-out group-hover:scale-105 motion-reduce:transform-none"
          />
        ) : null}
      </div>
      <div className="grid min-w-0 flex-1 gap-0.5">
        <p className="stencil text-xs text-action">
          {decade} — {decade + 9}
        </p>
        <h3 className="display text-lg leading-tight">{decadeTitle(decade)}</h3>
        <p className="text-sm text-muted">{count === 1 ? "1 camiseta" : `${count} camisetas`}</p>
      </div>
      <Icon
        name="flecha-diagonal"
        size="sm"
        className="text-muted transition-[color,translate] duration-[var(--dur-base)] ease-out group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-action"
      />
    </Link>
  );
}
