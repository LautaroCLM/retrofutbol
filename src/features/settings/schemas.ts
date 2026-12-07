import { z } from "zod";

import { money, name, optionalText } from "@/features/catalog/schemas/primitives";

z.config(z.locales.es());

export const shippingMethodSchema = z.object({
  name: name(80),
  kind: z.enum(["shipping", "pickup"]),
  description: optionalText(300),
  price: z.number().min(0).max(10_000_000),
  freeOverAmount: money.nullable(),
  etaText: optionalText(80),
  sortOrder: z.number().int().min(0).max(1_000),
  isActive: z.boolean(),
});

export const storeSettingsSchema = z.object({
  contactEmail: optionalText(160),
  whatsapp: z
    .string()
    .trim()
    .regex(/^\d{10,15}$/, { error: "Solo números, con código de país. Ej.: 5491122334455." })
    .or(z.literal("").transform(() => null))
    .nullable(),
  pickupNote: optionalText(300),
  reservationHours: z.number().int().min(1).max(168),
  transferDiscountPercent: z.number().min(0).max(50),
  lowStockThreshold: z.number().int().min(0).max(1_000),
});

export const bankTransferSchema = z.object({
  holder: name(100),
  bank: optionalText(80),
  alias: name(40),
  cbu: z
    .string()
    .trim()
    .regex(/^\d{22}$/, { error: "El CBU tiene 22 números." }),
  cuit: z
    .string()
    .trim()
    .regex(/^\d{11}$/, { error: "El CUIT tiene 11 números, sin guiones." })
    .or(z.literal("").transform(() => null))
    .nullable(),
});
