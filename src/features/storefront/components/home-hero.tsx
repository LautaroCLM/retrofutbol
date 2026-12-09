import type { CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";

/** Portada: mensaje a la izquierda y la foto de campaña a la derecha, sobre el mismo negro. */
export function HomeHero() {
  return (
    <section className="mx-auto max-w-[var(--container-max)] px-3 pt-3 lg:px-8 lg:pt-6">
      <div className="sobre-tinta grid overflow-hidden rounded-panel bg-band text-on-band lg:grid-cols-[5fr_7fr]">
        <div className="flex flex-col items-start justify-center gap-5 p-6 py-10 sm:p-10 lg:p-12">
          <h1 className="entrada display text-display-lg">La historia no pasa de moda.</h1>
          <p
            className="entrada max-w-md text-lg text-ink-200"
            style={{ "--orden": 1 } as CSSProperties}
          >
            Camisetas de fútbol retro de clubes y selecciones. Elegí tu equipo, tu año y tu talle.
          </p>
          <div
            className="entrada flex flex-wrap items-center gap-x-6 gap-y-2"
            style={{ "--orden": 2 } as CSSProperties}
          >
            <Link
              href="/catalogo"
              className="inline-flex h-12 items-center rounded-pill bg-signature px-7 font-semibold text-black no-underline transition-[background-color,scale] duration-[var(--dur-fast)] ease-out hover:bg-[#6dcdfa] active:scale-[.97]"
            >
              Ver el catálogo
            </Link>
            <Link
              href="/#epocas"
              className="group py-3 font-semibold no-underline transition-colors duration-[var(--dur-fast)] hover:text-signature"
            >
              Explorar épocas{" "}
              <span
                aria-hidden="true"
                className="inline-block transition-transform duration-[var(--dur-base)] ease-out group-hover:translate-x-1"
              >
                →
              </span>
            </Link>
          </div>
        </div>
        <div className="relative aspect-[16/9] overflow-hidden lg:aspect-auto lg:min-h-[26rem]">
          <Image
            src="/brand/portada-argentina.webp"
            alt="Camiseta retro azul a bastones de la selección argentina sobre fondo oscuro"
            fill
            priority
            sizes="(min-width: 1280px) 750px, (min-width: 1024px) 58vw, 100vw"
            className="entrada-foto object-cover"
          />
          {/* Funde el borde de la foto con el negro del panel. */}
          <span
            aria-hidden="true"
            className="absolute inset-y-0 left-0 hidden w-1/3 bg-gradient-to-r from-black to-transparent lg:block"
          />
        </div>
      </div>
    </section>
  );
}
