import { defineConfig } from "vitest/config";

// Tests de las reglas de Firestore y Storage. Necesitan los emuladores: `npm run test:rules`.
export default defineConfig({
  test: {
    environment: "node",
    include: ["firebase/tests/**/*.test.ts"],
    testTimeout: 20_000,
    // Todos los archivos comparten los mismos emuladores.
    fileParallelism: false,
  },
});
