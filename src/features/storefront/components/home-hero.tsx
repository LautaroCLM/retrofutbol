import Image from "next/image";
import Link from "next/link";

import { cx } from "@/lib/cx";

import type { StoreProduct } from "../types";

/** Portada: mensaje a la izquierda y la camiseta destacada del catálogo a la derecha. */
export function HomeHero({ product }: { product: StoreProduct | undefined }) {
  const cover = product?.images[0];
  return (
    <section className="mx-auto max-w-[var(--container-max)] px-3 pt-3 lg:px-8 lg:pt-6">
      <div
        className={cx(
          "sobre-tinta grid overflow-hidden rounded-panel bg-band text-on-band",
          cover && "lg:grid-cols-[5fr_7fr]",
        )}
      >
        <div className="flex flex-col items-start justify-center gap-5 p-6 py-10 sm:p-10 lg:p-12">
          <h1 className="display text-display-lg">La historia no pasa de moda.</h1>
          <p className="max-w-md text-lg text-ink-200">
            Camisetas de fútbol retro de clubes y selecciones. Elegí tu equipo, tu año y tu talle.
          </p>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <Link
              href="/catalogo"
              className="inline-flex h-12 items-center rounded-pill bg-signature px-7 font-semibold text-black no-underline hover:opacity-90"
            >
              Ver el catálogo
            </Link>
            <Link href="/#epocas" className="py-3 font-semibold no-underline hover:text-signature">
              Explorar épocas →
            </Link>
          </div>
        </div>
        {product && cover ? (
          <Link
            href={`/catalogo/${product.id}`}
            aria-label={`Ver ${product.name}`}
            className="relative mx-auto mb-8 block aspect-[4/5] w-3/4 max-w-xs self-center overflow-hidden rounded-etiqueta lg:my-8 lg:w-full lg:max-w-sm"
          >
            <Image
              src={cover.url}
              alt={cover.alt}
              fill
              priority
              sizes="(min-width: 1024px) 384px, 75vw"
              className="object-cover"
            />
          </Link>
        ) : null}
      </div>
    </section>
  );
}
