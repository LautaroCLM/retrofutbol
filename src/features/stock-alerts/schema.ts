import { z } from "zod";

z.config(z.locales.es());

export const stockAlertSchema = z.object({
  productId: z.string().regex(/^[a-z0-9-]{1,130}$/),
  variantId: z.string({ error: "Elegí el talle." }).regex(/^[a-z0-9-]{1,60}$/, {
    error: "Elegí el talle.",
  }),
  email: z
    .string()
    .trim()
    .max(160, { error: "Máximo 160 caracteres." })
    .pipe(z.email({ error: "Revisá el email." }))
    .transform((v) => v.toLowerCase()),
});
export type StockAlertInput = z.infer<typeof stockAlertSchema>;
