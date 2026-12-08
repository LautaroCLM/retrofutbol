import Image from "next/image";
import Link from "next/link";

import { cx } from "@/lib/cx";

import type { StoreCollection } from "../resolve";

/** Tarjeta de colección para el inicio: hasta tres fotos de sus camisetas y el nombre. */
export function CollectionCard({ collection }: { collection: StoreCollection }) {
  const covers = collection.products.flatMap((p) => p.images[0] ?? []).slice(0, 3);
  const count = collection.products.length;
  return (
    <Link
      href={`/colecciones/${collection.id}`}
      className="group flex h-full flex-col gap-4 rounded-panel border border-border-subtle bg-tag p-5 no-underline elevar"
    >
      <div
        className={cx(
          "grid aspect-[4/3] gap-1.5 overflow-hidden rounded-etiqueta bg-cream-200",
          covers.length === 2 && "grid-cols-2",
          covers.length >= 3 && "grid-cols-3 grid-rows-2",
        )}
      >
        {covers.map((cover, i) => (
          <div
            key={cover.url}
            className={cx("relative", covers.length >= 3 && i === 0 && "col-span-2 row-span-2")}
          >
            <Image
              src={cover.url}
              alt=""
              fill
              sizes="(min-width: 1280px) 260px, (min-width: 640px) 22vw, 60vw"
              className="object-cover transition-transform duration-500 ease-out group-hover:scale-105 motion-reduce:transform-none"
            />
          </div>
        ))}
      </div>
      <div className="flex items-start justify-between gap-3">
        <div className="grid gap-1">
          <p className="stencil text-[13px] text-action uppercase">Colección</p>
          <h3 className="display text-2xl">{collection.name}</h3>
          <p className="text-sm text-muted">{count === 1 ? "1 camiseta" : `${count} camisetas`}</p>
        </div>
        <span
          aria-hidden="true"
          className="text-xl text-muted transition-[color,translate] duration-[var(--dur-base)] ease-out group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-action"
        >
          ↗
        </span>
      </div>
    </Link>
  );
}
