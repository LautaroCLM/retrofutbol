import type { MetadataRoute } from "next";
import { connection } from "next/server";

import { getActiveCollections } from "@/features/collections/repository";
import { resolveCollections } from "@/features/collections/resolve";
import { PAGE_DEFS } from "@/features/pages/config";
import { getPublishedProducts } from "@/features/storefront/queries";
import { getPublicEnv } from "@/lib/env/public";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await connection();
  const site = getPublicEnv().NEXT_PUBLIC_SITE_URL;
  const [products, active] = await Promise.all([getPublishedProducts(), getActiveCollections()]);
  const collections = resolveCollections(active, products);
  return [
    { url: site, changeFrequency: "daily", priority: 1 },
    { url: `${site}/catalogo`, changeFrequency: "daily", priority: 0.9 },
    ...["/contacto", "/ayuda", ...PAGE_DEFS.map((p) => p.path)].map((path) => ({
      url: `${site}${path}`,
      changeFrequency: "monthly" as const,
      priority: 0.4,
    })),
    ...collections.map((c) => ({
      url: `${site}/colecciones/${c.id}`,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
    ...products.map((p) => ({
      url: `${site}/catalogo/${p.id}`,
      lastModified: p.publishedAtMs ? new Date(p.publishedAtMs) : undefined,
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
  ];
}
