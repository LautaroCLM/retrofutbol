import Image from "next/image";

import type { StoreImage } from "../types";

/** Fotos en una pista con imán: se desliza con el dedo en el celular y se recorre con el teclado. */
export function Gallery({ images, name }: { images: StoreImage[]; name: string }) {
  if (images.length === 0) {
    return (
      <div className="azulejo grid aspect-[4/5] place-items-center rounded-chapa p-6 text-center text-muted">
        Foto próximamente
      </div>
    );
  }
  return (
    <section aria-roledescription="galería" aria-label={`Fotos de ${name}`}>
      <div
        tabIndex={0}
        className="azulejo flex snap-x snap-mandatory gap-3 overflow-x-auto rounded-chapa p-3 [scrollbar-width:thin] lg:grid lg:grid-cols-2 lg:overflow-visible"
      >
        {images.map((image, index) => (
          <figure key={image.url} className="w-[88%] shrink-0 snap-center lg:w-auto">
            <Image
              src={image.url}
              alt={image.alt}
              width={image.width ?? 1200}
              height={image.height ?? 1500}
              sizes="(min-width: 1024px) 30vw, 88vw"
              placeholder={image.blurDataUrl ? "blur" : "empty"}
              blurDataURL={image.blurDataUrl ?? undefined}
              priority={index === 0}
              className="h-auto w-full rounded-chapa"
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
