import { z } from "zod";

/** Datos del formulario de ingreso. Se validan en el servidor aunque el navegador ya lo haga. */
export const signInSchema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .max(254, { error: "Revisá el email." })
    .pipe(z.email({ error: "Revisá el email." })),
  password: z.string().min(1, { error: "Escribí tu contraseña." }).max(200),
});

export type SignInInput = z.infer<typeof signInSchema>;
