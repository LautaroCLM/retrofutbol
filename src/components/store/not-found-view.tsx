import Link from "next/link";

import { SocialButton } from "./social-button";

/** Contenido del 404 de la tienda: qué pasó y por dónde seguir. Sin datos ni interacción. */
export function NotFoundView() {
  return (
    <section className="cascada mx-auto grid max-w-xl justify-items-center gap-5 px-4 pt-16 pb-24 text-center lg:pt-24">
      <p className="stencil text-sm text-action">Error 404</p>
      <h1 className="display text-display-lg">Esta camiseta no está en el vestuario.</h1>
      <p className="max-w-md text-muted">
        La página que buscás no existe o se movió. Puede que el enlace esté mal escrito o que la
        camiseta ya no esté publicada.
      </p>
      <div className="mt-2 flex flex-wrap justify-center gap-3">
        <Link
          href="/catalogo"
          className="inline-flex h-12 items-center rounded-pill bg-signature px-7 font-semibold text-black no-underline transition-[background-color,scale] duration-[var(--dur-fast)] ease-out hover:bg-[#6dcdfa] active:scale-[.97]"
        >
          Ver el catálogo
        </Link>
        <Link
          href="/"
          className="inline-flex h-12 items-center rounded-pill border border-border-control px-7 font-semibold no-underline transition-colors duration-[var(--dur-fast)] hover:bg-cream-200"
        >
          Ir al inicio
        </Link>
      </div>
      <div className="mt-4 flex items-center gap-3 text-sm text-muted">
        <SocialButton red="whatsapp" />
        <span>¿Buscás una camiseta en particular? Escribinos.</span>
      </div>
    </section>
  );
}
