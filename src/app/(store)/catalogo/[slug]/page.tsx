import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";

import { ProductDetail } from "@/features/storefront/components/product-detail";
import { getPublishedProduct, getPublishedProducts } from "@/features/storefront/queries";
import { relatedProducts } from "@/features/storefront/related";
import { getPublicEnv } from "@/lib/env/public";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  await connection();
  const product = await getPublishedProduct((await params).slug);
  if (!product) return { title: "Camiseta no encontrada", robots: { index: false } };
  const title = product.seoTitle ?? product.name;
  const description =
    product.seoDescription ??
    `${product.name}${product.teamName ? ` de ${product.teamName}` : ""}. Camiseta de fútbol retro, con envío a todo el país.`;
  const cover = product.images[0];
  return {
    title,
    description,
    alternates: { canonical: `/catalogo/${product.id}` },
    openGraph: {
      title,
      description,
      type: "website",
      images: cover ? [{ url: cover.url }] : undefined,
    },
  };
}

export default function ProductPage({ params }: Props) {
  return (
    <Suspense fallback={<div className="min-h-[60dvh]" aria-busy="true" />}>
      <Detail params={params} />
    </Suspense>
  );
}

async function Detail({ params }: Props) {
  await connection();
  const { slug } = await params;
  const [product, all] = await Promise.all([getPublishedProduct(slug), getPublishedProducts()]);
  if (!product) notFound();
  const site = getPublicEnv().NEXT_PUBLIC_SITE_URL;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description ?? undefined,
    image: product.images.map((i) => i.url),
    brand: product.brandName ? { "@type": "Brand", name: product.brandName } : undefined,
    offers: {
      "@type": "Offer",
      url: `${site}/catalogo/${product.id}`,
      priceCurrency: "ARS",
      price: product.minPrice,
      availability:
        product.totalStock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
    },
  };

  return (
    <>
      <ProductDetail product={product} related={relatedProducts(all, product)} />
      <script
        type="application/ld+json"
        // JSON.stringify no escapa "<": se escapa para que ningún texto cargado cierre el script.
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
    </>
  );
}
