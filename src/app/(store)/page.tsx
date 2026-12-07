import type { Metadata } from "next";
import { Suspense } from "react";

import { ButtonLink } from "@/components/ui/button";
import { HomeSections } from "@/features/storefront/components/home-sections";

export const metadata: Metadata = {
  title: { absolute: "Todo Retro Fútbol · Camisetas de fútbol retro" },
  description:
    "Camisetas de fútbol retro de clubes y selecciones de todas las épocas, con envío a todo el país.",
  alternates: { canonical: "/" },
};

export default function Home() {
  return (
    <>
      <section className="azulejo">
        <div className="mx-auto grid max-w-[var(--container-max)] gap-5 px-3 py-14 lg:px-8 lg:py-24">
          <h1 className="display max-w-3xl text-display-lg">Camisetas de fútbol retro</h1>
          <p className="max-w-xl text-lg">
            Clubes y selecciones de todas las épocas. Elegí tu equipo, tu año y tu talle.
          </p>
          <ButtonLink href="/catalogo" className="justify-self-start">
            Ver el catálogo
          </ButtonLink>
        </div>
      </section>
      <Suspense fallback={<div className="min-h-[40dvh]" aria-busy="true" />}>
        <HomeSections />
      </Suspense>
    </>
  );
}
