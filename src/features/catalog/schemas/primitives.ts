import { z } from "zod";

/**
 * Piezas comunes de los esquemas del catálogo. Firestore no valida el contenido de los documentos,
 * así que estas reglas son la única barrera: se aplican en cada Server Action antes de escribir.
 */

export const slug = z
  .string()
  .max(120)
  .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, { error: "Usá minúsculas, números y guiones." });

export const name = (max: number) =>
  z.string().trim().min(1, { error: "Es obligatorio." }).max(max);

/** Dinero en pesos con hasta dos decimales. */
export const money = z
  .number()
  .positive({ error: "Tiene que ser mayor que cero." })
  .max(100_000_000)
  .multipleOf(0.01);

export const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .transform((value) => value || null)
    .nullable();
