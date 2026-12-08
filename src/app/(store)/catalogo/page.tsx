import type { Metadata } from "next";
import { Suspense } from "react";

import { CatalogView } from "@/features/storefront/components/catalog-view";
import { parseFilters } from "@/features/storefront/filters";

export const metadata: Metadata = {
  title: "Catálogo",
  description:
    "Camisetas de fútbol retro de clubes y selecciones. Elegí tu equipo, tu época y tu talle.",
  // Las URL con filtros comparten el contenido del catálogo: se indexa solo la principal.
  alternates: { canonical: "/catalogo" },
};

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default function CatalogoPage({ searchParams }: Props) {
  return (
    <Suspense fallback={<div className="min-h-[60dvh]" aria-busy="true" />}>
      <Results searchParams={searchParams} />
    </Suspense>
  );
}

async function Results({ searchParams }: Props) {
  const params = await searchParams;
  return <CatalogView filters={parseFilters(params)} focusSearch={params.buscar === "1"} />;
}
