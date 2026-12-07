import { parseEnv, publicEnvSchema } from "./schema";

/**
 * Variables públicas, utilizables en servidor y navegador.
 * Se referencian una por una para que Next.js las incruste en el bundle.
 */
export function getPublicEnv() {
  return parseEnv(publicEnvSchema, {
    NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL,
    NEXT_PUBLIC_TURNSTILE_SITE_KEY: process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY,
  });
}
