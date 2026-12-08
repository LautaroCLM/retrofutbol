import Image from "next/image";

import { cx } from "@/lib/cx";

import type { StoreImage } from "../types";

/** Fotos en una pista con imán: se desliza con el dedo en el celular y se recorre con el teclado. */
export function Gallery({ images, name }: { images: StoreImage[]; name: string }) {
  if (images.length === 0) {
    return (
      <div className="azulejo grid aspect-[4/5] place-items-center rounded-etiqueta p-6 text-center text-muted">
        Foto próximamente
      </div>
    );
  }
  return (
    <section aria-roledescription="galería" aria-label={`Fotos de ${name}`}>
      <div
        tabIndex={0}
        className={cx(
          "flex snap-x snap-mandatory gap-3 overflow-x-auto [scrollbar-width:thin] lg:grid lg:overflow-visible",
          images.length > 1 && "lg:grid-cols-2",
        )}
      >
        {images.map((image, index) => (
          <figure
            key={image.url}
            className={cx(
              "shrink-0 snap-center overflow-hidden rounded-etiqueta bg-cream-200 lg:w-auto",
              images.length > 1 ? "w-[88%]" : "w-full lg:mx-auto lg:max-w-lg",
              // La portada ocupa todo el ancho cuando quedaría una foto sola en la última fila.
              index === 0 && images.length % 2 === 1 && "lg:col-span-2",
            )}
          >
            <Image
              src={image.url}
              alt={image.alt}
              width={image.width ?? 1200}
              height={image.height ?? 1500}
              sizes="(min-width: 1280px) 700px, (min-width: 1024px) 56vw, 100vw"
              placeholder={image.blurDataUrl ? "blur" : "empty"}
              blurDataURL={image.blurDataUrl ?? undefined}
              priority={index === 0}
              className="h-auto w-full"
            />
          </figure>
        ))}
      </div>
      {images.length > 1 ? (
        <p className="num-tab mt-2 text-center text-sm text-muted lg:hidden">
          {images.length} fotos · deslizá para ver más
        </p>
      ) : null}
    </section>
  );
}
