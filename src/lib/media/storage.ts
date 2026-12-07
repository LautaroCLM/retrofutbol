import "server-only";

import { getStorage } from "firebase-admin/storage";

import { getServerEnv } from "@/lib/env/server";
import { getAdminApp } from "@/lib/firebase/admin";

import {
  CLOUDINARY_PREFIX,
  cloudinaryUrl,
  deleteFromCloudinary,
  isCloudinaryPath,
  uploadToCloudinary,
  type CloudinaryConfig,
} from "./cloudinary";

/**
 * Único punto que sabe dónde viven las fotos. Con las tres variables de Cloudinary, las fotos nuevas
 * van a Cloudinary; sin ellas, a Firebase Storage (en local, el emulador).
 */
function cloudinaryConfig(): CloudinaryConfig | null {
  const env = getServerEnv();
  const { CLOUDINARY_CLOUD_NAME: cloudName, CLOUDINARY_API_KEY: apiKey } = env;
  const apiSecret = env.CLOUDINARY_API_SECRET;
  return cloudName && apiKey && apiSecret ? { cloudName, apiKey, apiSecret } : null;
}

function requireCloudinary() {
  const config = cloudinaryConfig();
  if (!config) throw new Error("Faltan las variables de Cloudinary.");
  return config;
}

function bucketName() {
  const env = getServerEnv();
  return env.FIREBASE_STORAGE_BUCKET ?? `${env.FIREBASE_PROJECT_ID}.firebasestorage.app`;
}

const bucket = () => getStorage(getAdminApp()).bucket(bucketName());

/** Nombre de archivo para una foto nueva. */
export const newPhotoPath = (productId: string, id: string) =>
  `products/${productId}/${cloudinaryConfig() ? CLOUDINARY_PREFIX : ""}${id}.webp`;

export async function savePhoto(path: string, data: Buffer) {
  if (isCloudinaryPath(path)) return uploadToCloudinary(requireCloudinary(), path, data);
  await bucket()
    .file(path)
    .save(data, {
      resumable: false,
      contentType: "image/webp",
      metadata: { cacheControl: "public, max-age=31536000, immutable" },
    });
}

export async function deletePhoto(path: string) {
  if (isCloudinaryPath(path)) return deleteFromCloudinary(requireCloudinary(), path);
  await bucket().file(path).delete({ ignoreNotFound: true });
}

/** URL pública de lectura de una foto. */
export function publicFileUrl(path: string) {
  if (isCloudinaryPath(path)) {
    return cloudinaryUrl(getServerEnv().CLOUDINARY_CLOUD_NAME ?? "", path);
  }
  const emulator = process.env.FIREBASE_STORAGE_EMULATOR_HOST;
  const host = emulator ? `http://${emulator}` : "https://firebasestorage.googleapis.com";
  return `${host}/v0/b/${bucketName()}/o/${encodeURIComponent(path)}?alt=media`;
}
