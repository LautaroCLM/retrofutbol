import { z } from "zod";

z.config(z.locales.es());

const text = (max: number) =>
  z
    .string()
    .trim()
    .max(max, { error: `Máximo ${max} caracteres.` });

export const withdrawalSchema = z.object({
  orderNumber: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^TRF-\d{6}$/, { error: "El número de pedido tiene este formato: TRF-000123." }),
  fullName: text(100).pipe(z.string().min(2, { error: "Escribí tu nombre y apellido." })),
  email: text(160)
    .pipe(z.email({ error: "Revisá el email." }))
    .transform((v) => v.toLowerCase()),
  phone: text(30).transform((v) => v || null),
  reason: text(1000).transform((v) => v || null),
});
export type WithdrawalInput = z.infer<typeof withdrawalSchema>;
