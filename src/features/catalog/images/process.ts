import "server-only";

import sharp from "sharp";

import { MAX_SIDE_PX } from "./limits";

const ALLOWED = new Set(["jpeg", "png", "webp", "avif"]);

export type ProcessedImage = {
  buffer: Buffer;
  width: number;
  height: number;
  blurDataUrl: string;
};

/**
 * Valida que el archivo sea de verdad una imagen (por su contenido, no por la extensión ni el tipo
 * que declara el navegador) y lo normaliza: gira según EXIF, achica y convierte a WebP sin metadatos
 * (así no viaja la ubicación GPS de la foto). Devuelve null si no es una imagen aceptada.
 */
export async function processImage(input: Buffer): Promise<ProcessedImage | null> {
  try {
    const meta = await sharp(input).metadata();
    if (!meta.format || !ALLOWED.has(meta.format)) return null;
    if (!meta.width || !meta.height) return null;

    const base = sharp(input).rotate().resize({
      width: MAX_SIDE_PX,
      height: MAX_SIDE_PX,
      fit: "inside",
      withoutEnlargement: true,
    });
    const { data, info } = await base.webp({ quality: 82 }).toBuffer({ resolveWithObject: true });
    const blur = await sharp(data).resize(12).webp({ quality: 40 }).toBuffer();
    return {
      buffer: data,
      width: info.width,
      height: info.height,
      blurDataUrl: `data:image/webp;base64,${blur.toString("base64")}`,
    };
  } catch {
    return null;
  }
}
