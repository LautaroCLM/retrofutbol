import Image from "next/image";
import Link from "next/link";

import { decadeTitle } from "../format";
import type { StoreImage } from "../types";

type EraCardProps = { decade: number; count: number; cover: StoreImage | undefined };

/** Tarjeta de época con la foto de una camiseta de esa década. */
export function EraCard({ decade, count, cover }: EraCardProps) {
  return (
    <Link
      href={`/catalogo?epoca=${decade}`}
      className="group flex flex-col gap-4 rounded-panel border border-border-subtle bg-tag p-5 no-underline elevar"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="grid gap-1">
          <p className="stencil text-[13px] text-action">
            {decade} — {decade + 9}
          </p>
          <h3 className="display text-2xl">{decadeTitle(decade)}</h3>
          <p className="text-sm text-muted">{count === 1 ? "1 camiseta" : `${count} camisetas`}</p>
        </div>
        <span
          aria-hidden="true"
          className="text-xl text-muted transition-[color,translate] duration-[var(--dur-base)] ease-out group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-action"
        >
          ↗
        </span>
      </div>
      <div className="relative aspect-square overflow-hidden rounded-etiqueta bg-cream-200">
        {cover ? (
          <Image
            src={cover.url}
            alt=""
            fill
            sizes="(min-width: 1280px) 360px, (min-width: 640px) 30vw, 90vw"
            className="object-cover transition-transform duration-500 ease-out group-hover:scale-105 motion-reduce:transform-none"
          />
        ) : null}
      </div>
    </Link>
  );
}
