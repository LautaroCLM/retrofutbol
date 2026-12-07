import type { NextConfig } from "next";

const dev = process.env.NODE_ENV !== "production";
const bucket =
  process.env.FIREBASE_STORAGE_BUCKET ?? `${process.env.FIREBASE_PROJECT_ID}.firebasestorage.app`;

const cloud = process.env.CLOUDINARY_CLOUD_NAME;

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  // Las fotos de producto se suben por Server Action: hasta 6 fotos de 10 MB por envío.
  experimental: { serverActions: { bodySizeLimit: "64mb" } },
  images: {
    // Solo las fotos de producto de nuestra cuenta (y el emulador en desarrollo).
    remotePatterns: [
      ...(cloud
        ? [
            {
              protocol: "https" as const,
              hostname: "res.cloudinary.com",
              pathname: `/${cloud}/image/upload/**`,
            },
          ]
        : []),
      {
        protocol: "https",
        hostname: "firebasestorage.googleapis.com",
        pathname: `/v0/b/${bucket}/o/**`,
        search: "?alt=media",
      },
      ...(dev
        ? [
            {
              protocol: "http" as const,
              hostname: "127.0.0.1",
              port: "56332",
              pathname: "/v0/b/**",
              search: "?alt=media",
            },
          ]
        : []),
    ],
    dangerouslyAllowLocalIP: dev,
  },
  async headers() {
    return [
      {
        // El link del pedido es secreto: no se indexa, no se guarda en cachés compartidas y no se filtra por Referer.
        source: "/pedido/:path*",
        headers: [
          { key: "Cache-Control", value: "private, no-store" },
          { key: "X-Robots-Tag", value: "noindex, nofollow" },
          { key: "Referrer-Policy", value: "no-referrer" },
        ],
      },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
