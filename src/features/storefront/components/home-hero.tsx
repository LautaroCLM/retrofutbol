import Image from "next/image";
import Link from "next/link";

/** Portada: mensaje a la izquierda y la foto de campaña a la derecha, sobre el mismo negro. */
export function HomeHero() {
  return (
    <section className="mx-auto max-w-[var(--container-max)] px-3 pt-3 lg:px-8 lg:pt-6">
      <div className="sobre-tinta grid overflow-hidden rounded-panel bg-band text-on-band lg:grid-cols-[5fr_7fr]">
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
        <div className="relative aspect-[16/9] lg:aspect-auto lg:min-h-[26rem]">
          <Image
            src="/brand/portada.webp"
            alt="Camiseta retro a bastones celestes y blancos sobre fondo oscuro"
            fill
            priority
            sizes="(min-width: 1280px) 750px, (min-width: 1024px) 58vw, 100vw"
            className="object-cover"
          />
          {/* Funde el fondo gris oscuro de la foto con el negro del panel. */}
          <span
            aria-hidden="true"
            className="absolute inset-y-0 left-0 hidden w-1/3 bg-gradient-to-r from-black to-transparent lg:block"
          />
        </div>
      </div>
    </section>
  );
}
