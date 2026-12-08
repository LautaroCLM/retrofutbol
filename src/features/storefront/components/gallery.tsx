"use client";

import Image from "next/image";
import { useRef, useState } from "react";

import { cx } from "@/lib/cx";

import type { StoreImage } from "../types";

/**
 * En el celular: foto grande que se desliza con el dedo y, abajo, las miniaturas para saltar a
 * cada una. En la computadora las fotos se muestran todas en grilla.
 */
export function Gallery({ images, name }: { images: StoreImage[]; name: string }) {
  const track = useRef<HTMLDivElement>(null);
  const [current, setCurrent] = useState(0);

  if (images.length === 0) {
    return (
      <div className="azulejo grid aspect-[4/5] place-items-center rounded-etiqueta p-6 text-center text-muted">
        Foto próximamente
      </div>
    );
  }

  const many = images.length > 1;

  function onScroll() {
    const el = track.current;
    if (!el || !el.clientWidth) return;
    setCurrent(Math.round(el.scrollLeft / el.clientWidth));
  }

  function show(index: number) {
    const el = track.current;
    if (!el) return;
    el.scrollTo({ left: index * el.clientWidth });
    setCurrent(index);
  }

  return (
    <section aria-roledescription="galería" aria-label={`Fotos de ${name}`}>
      <div className="relative">
        <div
          ref={track}
          tabIndex={0}
          onScroll={many ? onScroll : undefined}
          className={cx(
            "flex snap-x snap-mandatory overflow-x-auto rounded-etiqueta [scrollbar-width:none] lg:grid lg:gap-3 lg:overflow-visible lg:rounded-none",
            many && "lg:grid-cols-2",
          )}
        >
          {images.map((image, index) => (
            <figure
              key={image.url}
              className={cx(
                "aspect-square w-full shrink-0 snap-center overflow-hidden bg-cream-200 lg:aspect-auto lg:rounded-etiqueta",
                !many && "lg:mx-auto lg:max-w-lg",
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
                className="size-full object-cover lg:h-auto"
              />
            </figure>
          ))}
        </div>
        {many ? (
          <p
            aria-hidden="true"
            className="num-tab absolute right-3 bottom-3 rounded-pill bg-tag/90 px-2.5 py-1 text-xs font-semibold backdrop-blur lg:hidden"
          >
            {current + 1}/{images.length}
          </p>
        ) : null}
      </div>

      {many ? (
        <ul className="mt-3 flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] lg:hidden">
          {images.map((image, index) => (
            <li key={image.url} className="shrink-0">
              <button
                type="button"
                onClick={() => show(index)}
                aria-label={`Ver foto ${index + 1} de ${images.length}`}
                aria-current={index === current ? "true" : undefined}
                className={cx(
                  "block size-16 overflow-hidden rounded-chapa border bg-cream-200 transition-[border-color,opacity] duration-[var(--dur-fast)]",
                  index === current
                    ? "border-ink"
                    : "border-border-subtle opacity-70 active:opacity-100",
                )}
              >
                <Image
                  src={image.url}
                  alt=""
                  width={128}
                  height={128}
                  sizes="64px"
                  className="size-full object-cover"
                />
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </section>
  );
}
