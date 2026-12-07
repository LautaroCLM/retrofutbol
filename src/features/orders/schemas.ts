import { z } from "zod";

import { PAYMENT_METHODS } from "./types";

z.config(z.locales.es());

const text = (min: number, max: number) =>
  z
    .string()
    .trim()
    .min(min, { error: "Completá este campo." })
    .max(max, { error: "Es demasiado largo." });

export const MAX_LINE_QUANTITY = 10;
export const MAX_LINES = 20;

export const lineSchema = z.object({
  productId: z.string().min(1).max(160),
  variantId: z.string().min(1).max(160),
  quantity: z.number().int().min(1).max(MAX_LINE_QUANTITY),
});

export const addressSchema = z.object({
  street: text(2, 120),
  number: text(1, 12),
  floor: z.string().trim().max(30),
  city: text(2, 80),
  province: text(2, 60),
  postalCode: z
    .string()
    .trim()
    .regex(/^[A-Za-z]?\d{4}([A-Za-z]{3})?$/, { error: "Código postal inválido." }),
});

export const contactSchema = z.object({
  name: text(2, 100),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .max(160)
    .pipe(z.email({ error: "Escribí un email válido." })),
  phone: z
    .string()
    .trim()
    .regex(/^[\d\s()+-]{8,20}$/, { error: "Escribí un teléfono válido, con característica." }),
});

/** Lo que el navegador manda al finalizar la compra. Nunca incluye precios ni totales. */
export const checkoutSchema = z.object({
  requestId: z.string().min(16).max(64),
  items: z.array(lineSchema).min(1, { error: "La bolsa está vacía." }).max(MAX_LINES),
  contact: contactSchema,
  shippingMethodId: z.string().min(1).max(160),
  address: addressSchema.nullable(),
  paymentMethod: z.enum(PAYMENT_METHODS),
  notes: z.string().trim().max(500),
});

export type CheckoutInput = z.infer<typeof checkoutSchema>;
