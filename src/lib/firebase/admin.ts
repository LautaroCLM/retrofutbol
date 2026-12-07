import "server-only";

import { cert, getApps, initializeApp, type App } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getFirestore } from "firebase-admin/firestore";

import { getServerEnv } from "@/lib/env/server";

/** Los emuladores aceptan tokens sin firma: jamás pueden estar activos en producción. */
function usingEmulators() {
  const active = Boolean(process.env.FIREBASE_AUTH_EMULATOR_HOST);
  if (active && process.env.NODE_ENV === "production") {
    throw new Error("FIREBASE_AUTH_EMULATOR_HOST no puede estar definida en producción.");
  }
  return active;
}

function readServiceAccount(json: string) {
  try {
    return JSON.parse(json) as Parameters<typeof cert>[0];
  } catch {
    // No se propaga el error original: podría citar parte del secreto.
    throw new Error("FIREBASE_SERVICE_ACCOUNT_JSON no es un JSON válido.");
  }
}

export function getAdminApp(): App {
  const existing = getApps()[0];
  if (existing) return existing;

  const env = getServerEnv();
  if (env.FIREBASE_SERVICE_ACCOUNT_JSON) {
    return initializeApp({
      credential: cert(readServiceAccount(env.FIREBASE_SERVICE_ACCOUNT_JSON)),
      projectId: env.FIREBASE_PROJECT_ID,
    });
  }
  if (!usingEmulators()) {
    throw new Error("Falta FIREBASE_SERVICE_ACCOUNT_JSON (solo se omite con los emuladores).");
  }
  return initializeApp({ projectId: env.FIREBASE_PROJECT_ID });
}

/** Admin SDK de Auth. Solo servidor: ignora las reglas de seguridad. */
export function adminAuth() {
  return getAuth(getAdminApp());
}

/** Admin SDK de Firestore. Solo servidor: ignora las reglas de seguridad. */
export function adminDb() {
  return getFirestore(getAdminApp());
}
