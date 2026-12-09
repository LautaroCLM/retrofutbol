import type { CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";

/** Portada: mensaje a la izquierda y la camiseta flotando a la derecha, sobre el mismo negro. */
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
        {/* La camiseta recortada flota sobre el mismo negro liso del panel: no hay borde de foto. */}
        <div className="grid place-items-center px-6 pt-2 pb-12 lg:min-h-[26rem] lg:py-12">
          <div className="entrada-foto relative w-[min(68%,17rem)] sm:w-[min(50%,19rem)] lg:w-[min(62%,22rem)]">
            <span
              aria-hidden="true"
              className="flotar-piso absolute inset-x-[16%] -bottom-7 h-6 rounded-[50%] bg-white/20 blur-xl"
            />
            <Image
              src="/brand/camiseta-argentina.webp"
              alt="Camiseta retro azul a bastones de la selección argentina"
              width={793}
              height={799}
              priority
              sizes="(min-width: 1024px) 352px, (min-width: 640px) 304px, 68vw"
              className="flotar relative h-auto w-full drop-shadow-[0_28px_36px_rgb(0_0_0/0.55)]"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
