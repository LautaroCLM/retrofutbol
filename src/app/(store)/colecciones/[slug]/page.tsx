import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";

import { getActiveCollections } from "@/features/collections/repository";
import { resolveCollections } from "@/features/collections/resolve";
import { CARDS_IN_CASCADE, ProductCard } from "@/features/storefront/components/product-card";
import { getPublishedProducts } from "@/features/storefront/queries";

type Props = { params: Promise<{ slug: string }> };

async function findCollection(slug: string) {
  const [collections, all] = await Promise.all([getActiveCollections(), getPublishedProducts()]);
  return resolveCollections(collections, all).find((c) => c.id === slug) ?? null;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  await connection();
  const collection = await findCollection((await params).slug);
  if (!collection) return { title: "Colección no encontrada", robots: { index: false } };
  const description =
    collection.description ?? `Camisetas de fútbol retro de la colección ${collection.name}.`;
  const cover = collection.products.find((p) => p.images.length > 0)?.images[0];
  return {
    title: collection.name,
    description,
    alternates: { canonical: `/colecciones/${collection.id}` },
    openGraph: {
      title: collection.name,
      description,
      type: "website",
      images: cover ? [{ url: cover.url }] : undefined,
    },
  };
}

export default function ColeccionPage({ params }: Props) {
  return (
    <Suspense fallback={<div className="min-h-[60dvh]" aria-busy="true" />}>
      <Detail params={params} />
    </Suspense>
  );
}

async function Detail({ params }: Props) {
  await connection();
  const collection = await findCollection((await params).slug);
  if (!collection) notFound();
  const count = collection.products.length;
  return (
    <div className="mx-auto max-w-[var(--container-max)] px-3 pb-16 lg:px-8">
      <ol aria-label="Estás en" className="flex flex-wrap gap-2 py-3 text-sm text-muted">
        <li>
          <Link href="/">Inicio</Link>
        </li>
        <li className="before:mr-2 before:content-['/']">
          <Link href="/#colecciones">Colecciones</Link>
        </li>
        <li aria-current="page" className="before:mr-2 before:content-['/']">
          {collection.name}
        </li>
      </ol>
      <header className="sobre-tinta entrada mt-2 rounded-panel bg-band p-6 text-on-band sm:p-10">
        <p className="stencil text-[13px] text-signature uppercase">Colección</p>
        <h1 className="display mt-2 text-display-lg">{collection.name}</h1>
        {collection.description ? (
          <p className="mt-3 max-w-2xl text-lg text-ink-200">{collection.description}</p>
        ) : null}
        <p className="mt-4 text-sm text-ink-200">
          {count} {count === 1 ? "camiseta" : "camisetas"}
        </p>
      </header>
      <ul className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4 lg:gap-6">
        {collection.products.map((p, i) => (
          <ProductCard
            key={p.id}
            product={p}
            priority={i < 2}
            orden={i < CARDS_IN_CASCADE ? i : undefined}
          />
        ))}
      </ul>
    </div>
  );
}
