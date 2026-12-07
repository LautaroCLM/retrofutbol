import { createHash } from "node:crypto";

export type CloudinaryConfig = { cloudName: string; apiKey: string; apiSecret: string };

/** Los archivos guardados en Cloudinary se reconocen por este prefijo en el nombre. */
export const CLOUDINARY_PREFIX = "cld-";

export const isCloudinaryPath = (path: string) =>
  path.split("/").pop()!.startsWith(CLOUDINARY_PREFIX);

const publicId = (path: string) => path.replace(/\.webp$/, "");

export const cloudinaryUrl = (cloudName: string, path: string) =>
  `https://res.cloudinary.com/${cloudName}/image/upload/${publicId(path)}.webp`;

/** Firma de Cloudinary: SHA-1 de los parámetros ordenados más el secreto. */
export function sign(params: Record<string, string>, apiSecret: string) {
  const base = Object.keys(params)
    .sort()
    .map((key) => `${key}=${params[key]}`)
    .join("&");
  return createHash("sha1")
    .update(base + apiSecret)
    .digest("hex");
}

async function call(
  config: CloudinaryConfig,
  action: "upload" | "destroy",
  params: Record<string, string>,
  file: Blob | null,
  fetcher: typeof fetch,
) {
  const signed = { ...params, timestamp: String(Math.floor(Date.now() / 1000)) };
  const body = new FormData();
  for (const [key, value] of Object.entries(signed)) body.set(key, value);
  body.set("api_key", config.apiKey);
  body.set("signature", sign(signed, config.apiSecret));
  if (file) body.set("file", file);

  const response = await fetcher(
    `https://api.cloudinary.com/v1_1/${config.cloudName}/image/${action}`,
    { method: "POST", body, signal: AbortSignal.timeout(30_000) },
  );
  // El mensaje no incluye parámetros ni claves.
  if (!response.ok) throw new Error(`Cloudinary ${action} respondió ${response.status}`);
}

export async function uploadToCloudinary(
  config: CloudinaryConfig,
  path: string,
  data: Buffer,
  fetcher: typeof fetch = fetch,
) {
  const folder = path.slice(0, path.lastIndexOf("/"));
  await call(
    config,
    "upload",
    { public_id: publicId(path), asset_folder: folder },
    new Blob([new Uint8Array(data)], { type: "image/webp" }),
    fetcher,
  );
}

export async function deleteFromCloudinary(
  config: CloudinaryConfig,
  path: string,
  fetcher: typeof fetch = fetch,
) {
  await call(config, "destroy", { public_id: publicId(path), invalidate: "true" }, null, fetcher);
}
