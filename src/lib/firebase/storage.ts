import "server-only";

import { getStorage } from "firebase-admin/storage";

import { getServerEnv } from "@/lib/env/server";

import { getAdminApp } from "./admin";

export function bucketName() {
  const env = getServerEnv();
  return env.FIREBASE_STORAGE_BUCKET ?? `${env.FIREBASE_PROJECT_ID}.firebasestorage.app`;
}

/** Bucket de fotos. Solo servidor: el Admin SDK ignora las reglas de Storage. */
export function adminBucket() {
  return getStorage(getAdminApp()).bucket(bucketName());
}

/** URL pública de lectura de una foto (las reglas permiten leer `products/**` a cualquiera). */
export function publicFileUrl(storagePath: string) {
  const encoded = encodeURIComponent(storagePath);
  const emulator = process.env.FIREBASE_STORAGE_EMULATOR_HOST;
  const host = emulator ? `http://${emulator}` : "https://firebasestorage.googleapis.com";
  return `${host}/v0/b/${bucketName()}/o/${encoded}?alt=media`;
}
