import type { MetadataRoute } from "next";

import { getPublicEnv } from "@/lib/env/public";

export default function robots(): MetadataRoute.Robots {
  const site = getPublicEnv().NEXT_PUBLIC_SITE_URL;
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/pedido", "/bolsa"] },
    sitemap: `${site}/sitemap.xml`,
  };
}
