"use server";

import { randomUUID } from "node:crypto";

import { revalidatePath, updateTag } from "next/cache";

import { CATALOG_TAG } from "@/features/storefront/catalog-tag";
import { requireStaff } from "@/features/auth/staff";
import { adminDb } from "@/lib/firebase/admin";
import { adminBucket } from "@/lib/firebase/storage";

import { MAX_FILES_PER_UPLOAD, MAX_IMAGES_PER_PRODUCT, MAX_UPLOAD_BYTES } from "./limits";
import { moveImage, removeImage } from "./list";
import { processImage } from "./process";
import { mutateImages, type ProductImage } from "./repository";

export type ImageFormState = { error: string | null; done: boolean };

const GENERIC = "No pudimos guardar la foto. Probá de nuevo en un momento.";
const PRODUCT_ID = /^[a-z0-9]+(-[a-z0-9]+)*$/;

async function productName(productId: string) {
  const doc = await adminDb().collection("products").doc(productId).get();
  return doc.exists ? String(doc.get("name")) : null;
}

/** Sube una o más fotos. Cada archivo se valida por contenido y se guarda como WebP liviano. */
export async function uploadImages(
  productId: string,
  _prev: ImageFormState,
  formData: FormData,
): Promise<ImageFormState> {
  await requireStaff();
  if (!PRODUCT_ID.test(productId)) return { error: GENERIC, done: false };
  const name = await productName(productId);
  if (!name) return { error: "El producto ya no existe.", done: false };

  const files = formData.getAll("files").filter((f): f is File => f instanceof File && f.size > 0);
  if (files.length === 0) return { error: "Elegí al menos una foto.", done: false };
  if (files.length > MAX_FILES_PER_UPLOAD) {
    return { error: `Subí hasta ${MAX_FILES_PER_UPLOAD} fotos por vez.`, done: false };
  }

  const uploaded: ProductImage[] = [];
  for (const file of files) {
    if (file.size > MAX_UPLOAD_BYTES) {
      return { error: `«${file.name}» pesa más de 10 MB.`, done: false };
    }
    const processed = await processImage(Buffer.from(await file.arrayBuffer()));
    if (!processed) {
      return {
        error: `«${file.name}» no es una foto válida (JPG, PNG, WebP o AVIF).`,
        done: false,
      };
    }
    const id = randomUUID();
    const storagePath = `products/${productId}/${id}.webp`;
    try {
      await adminBucket()
        .file(storagePath)
        .save(processed.buffer, {
          resumable: false,
          contentType: "image/webp",
          metadata: { cacheControl: "public, max-age=31536000, immutable" },
        });
    } catch {
      return { error: GENERIC, done: false };
    }
    uploaded.push({
      id,
      storagePath,
      alt: name,
      sortOrder: 0,
      width: processed.width,
      height: processed.height,
      blurDataUrl: processed.blurDataUrl,
    });
  }

  let tooMany = false;
  const saved = await mutateImages(productId, (current) => {
    if (current.length + uploaded.length > MAX_IMAGES_PER_PRODUCT) {
      tooMany = true;
      return null;
    }
    return [...current, ...uploaded].map((image, index) => ({ ...image, sortOrder: index }));
  });

  if (!saved) {
    // No quedaron referenciadas: se borran para no dejar archivos huérfanos.
    await Promise.allSettled(uploaded.map((i) => adminBucket().file(i.storagePath).delete()));
    return {
      error: tooMany ? `Un producto admite hasta ${MAX_IMAGES_PER_PRODUCT} fotos.` : GENERIC,
      done: false,
    };
  }
  revalidatePath(`/admin/productos/${productId}`);
  updateTag(CATALOG_TAG);
  return { error: null, done: true };
}

export async function deleteImage(productId: string, imageId: string) {
  await requireStaff();
  if (!PRODUCT_ID.test(productId)) return;
  let removedPath: string | null = null;
  await mutateImages(productId, (current) => {
    removedPath = current.find((i) => i.id === imageId)?.storagePath ?? null;
    return removedPath ? removeImage(current, imageId) : null;
  });
  if (removedPath) await adminBucket().file(removedPath).delete({ ignoreNotFound: true });
  revalidatePath(`/admin/productos/${productId}`);
  updateTag(CATALOG_TAG);
}

export async function moveImageAction(productId: string, imageId: string, direction: -1 | 1) {
  await requireStaff();
  if (!PRODUCT_ID.test(productId) || (direction !== -1 && direction !== 1)) return;
  await mutateImages(productId, (current) => moveImage(current, imageId, direction));
  revalidatePath(`/admin/productos/${productId}`);
  updateTag(CATALOG_TAG);
}
