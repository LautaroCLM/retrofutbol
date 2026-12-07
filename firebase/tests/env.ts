import { readFileSync } from "node:fs";

import { initializeTestEnvironment, type RulesTestEnvironment } from "@firebase/rules-unit-testing";

export const PROJECT_ID = "demo-todo-retro-futbol";

/** Entorno de prueba con las reglas reales del repositorio. Los puertos los toma de `emulators:exec`. */
export function createTestEnv(): Promise<RulesTestEnvironment> {
  return initializeTestEnvironment({
    projectId: PROJECT_ID,
    firestore: { rules: readFileSync("firebase/firestore.rules", "utf8") },
    storage: { rules: readFileSync("firebase/storage.rules", "utf8") },
  });
}

export const STAFF = { uid: "staff-1", claims: { role: "staff" } } as const;
export const OWNER = { uid: "owner-1", claims: { role: "owner" } } as const;
/** Cuenta de Auth sin rol: por ejemplo, alguien que se registró con la clave web pública. */
export const STRANGER = { uid: "extra-1", claims: {} } as const;
/** Un claim con otro valor tampoco da acceso. */
export const FAKE_ADMIN = { uid: "extra-2", claims: { role: "admin" } } as const;
