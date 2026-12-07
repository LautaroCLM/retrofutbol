import { defineConfig } from "vitest/config";

// Pruebas de integración contra el emulador de Firestore: `npm run test:integration`.
export default defineConfig({
  resolve: {
    tsconfigPaths: true,
    // `server-only` falla a propósito fuera de Next; acá corremos código de servidor en Node.
    alias: {
      "server-only": new URL("./firebase/tests/server-only-stub.ts", import.meta.url).pathname,
    },
  },
  test: {
    environment: "node",
    include: ["src/**/*.integration.ts"],
    testTimeout: 30_000,
    fileParallelism: false,
    env: {
      FIREBASE_PROJECT_ID: "demo-integracion",
      FIREBASE_WEB_API_KEY: "clave-de-prueba",
      NEXT_PUBLIC_SITE_URL: "http://localhost:3000",
      // Hace que el Admin SDK arranque sin credenciales (solo para el emulador).
      FIREBASE_AUTH_EMULATOR_HOST: "127.0.0.1:1",
    },
  },
});
