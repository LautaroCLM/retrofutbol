import { z } from "zod";

z.config(z.locales.es());

export const lookupSchema = z.object({
  orderNumber: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^TRF-\d{6}$/, { error: "El número de pedido tiene este formato: TRF-000123." }),
  email: z
    .string()
    .trim()
    .max(160)
    .pipe(z.email({ error: "Revisá el email." }))
    .transform((v) => v.toLowerCase()),
});
export type LookupInput = z.infer<typeof lookupSchema>;
