import { z } from "zod";

/**
 * Esquemas de variables de entorno.
 * Las públicas (NEXT_PUBLIC_*) se incrustan en el bundle del navegador: nunca deben contener secretos.
 * Las de servidor solo se leen desde código marcado con `server-only`.
 */

const url = z.url({ protocol: /^https?$/ });

export const publicEnvSchema = z.object({
  NEXT_PUBLIC_SITE_URL: url,
  /** Clave pública de Cloudflare Turnstile (la ve el navegador; no es secreta). */
  NEXT_PUBLIC_TURNSTILE_SITE_KEY: z.string().min(1).optional(),
});

export const serverEnvSchema = publicEnvSchema.extend({
  FIREBASE_PROJECT_ID: z.string().min(1),
  /** Clave web de Firebase: identifica el proyecto ante Auth. No es secreta, pero solo la usa el servidor. */
  FIREBASE_WEB_API_KEY: z.string().min(1),
  /** JSON de la cuenta de servicio. Obligatorio fuera de los emuladores (se verifica en el Admin SDK). */
  FIREBASE_SERVICE_ACCOUNT_JSON: z.string().min(2).optional(),
  /** Bucket de Storage para las fotos. Si falta se usa `<proyecto>.firebasestorage.app`. */
  FIREBASE_STORAGE_BUCKET: z.string().min(1).optional(),
  /** Clave secreta de Turnstile. En producción es obligatoria: sin ella no se aceptan pedidos. */
  TURNSTILE_SECRET_KEY: z.string().min(1).optional(),
  /** Resend: clave de API y remitente verificado (ej. «Todo Retro Fútbol <pedidos@tudominio.com.ar>»). */
  /** Cloudinary para las fotos. Con las tres, las fotos nuevas van ahí; sin ellas, a Firebase Storage. */
  CLOUDINARY_CLOUD_NAME: z.string().min(1).optional(),
  CLOUDINARY_API_KEY: z.string().min(1).optional(),
  CLOUDINARY_API_SECRET: z.string().min(1).optional(),
  RESEND_API_KEY: z.string().min(1).optional(),
  EMAIL_FROM: z.string().min(3).optional(),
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
