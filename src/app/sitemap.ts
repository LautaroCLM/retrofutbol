import type { MetadataRoute } from "next";
import { connection } from "next/server";

import { getPublishedProducts } from "@/features/storefront/queries";
import { getPublicEnv } from "@/lib/env/public";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await connection();
  const site = getPublicEnv().NEXT_PUBLIC_SITE_URL;
  const products = await getPublishedProducts();
  return [
    { url: site, changeFrequency: "daily", priority: 1 },
    { url: `${site}/catalogo`, changeFrequency: "daily", priority: 0.9 },
    ...products.map((p) => ({
      url: `${site}/catalogo/${p.id}`,
      lastModified: p.publishedAtMs ? new Date(p.publishedAtMs) : undefined,
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
  ];
}
