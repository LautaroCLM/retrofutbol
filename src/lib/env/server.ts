import "server-only";

import { parseEnv, serverEnvSchema } from "./schema";

/** Variables de servidor, incluidos los secretos. Importar este módulo desde un componente cliente rompe el build. */
export function getServerEnv() {
  return parseEnv(serverEnvSchema, process.env);
}
