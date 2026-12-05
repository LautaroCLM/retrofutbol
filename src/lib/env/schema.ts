import { z } from "zod";

/**
 * Esquemas de variables de entorno.
 * Las públicas (NEXT_PUBLIC_*) se incrustan en el bundle del navegador: nunca deben contener secretos.
 * Las de servidor solo se leen desde código marcado con `server-only`.
 */

const url = z.url({ protocol: /^https?$/ });

export const publicEnvSchema = z.object({
  NEXT_PUBLIC_SITE_URL: url,
  NEXT_PUBLIC_SUPABASE_URL: url,
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: z.string().min(20),
});

export const serverEnvSchema = publicEnvSchema.extend({
  SUPABASE_SECRET_KEY: z.string().min(20),
});

export type PublicEnv = z.infer<typeof publicEnvSchema>;
export type ServerEnv = z.infer<typeof serverEnvSchema>;

/** Valida y devuelve las variables, o lanza un error que lista solo los nombres inválidos (nunca los valores). */
export function parseEnv<T extends z.ZodType>(
  schema: T,
  source: Record<string, string | undefined>,
): z.infer<T> {
  const result = schema.safeParse(source);
  if (!result.success) {
    const names = [...new Set(result.error.issues.map((issue) => issue.path.join(".")))];
    throw new Error(
      `Variables de entorno faltantes o inválidas: ${names.join(", ")}. Revisá .env.local (ver .env.example).`,
    );
  }
  return result.data;
}
