import type { NextConfig } from "next";

const dev = process.env.NODE_ENV !== "production";
const bucket =
  process.env.FIREBASE_STORAGE_BUCKET ?? `${process.env.FIREBASE_PROJECT_ID}.firebasestorage.app`;

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  // Las fotos de producto se suben por Server Action: hasta 6 fotos de 10 MB por envío.
  experimental: { serverActions: { bodySizeLimit: "64mb" } },
  images: {
    // Solo las fotos de producto de nuestro bucket (y el emulador en desarrollo).
    remotePatterns: [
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
