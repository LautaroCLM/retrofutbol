import type { ZodType } from "zod";

import type { FieldDef } from "@/features/catalog/taxonomies/config";

import { bankTransferSchema, storeSettingsSchema } from "./schemas";

export type SettingsId = "store" | "bankTransfer";

export type SettingsDef = {
  id: SettingsId;
  title: string;
  intro: string;
  fields: FieldDef[];
  schema: ZodType<Record<string, unknown>>;
  defaults: Record<string, string>;
};

export const SETTINGS: Record<SettingsId, SettingsDef> = {
  store: {
    id: "store",
    title: "Tienda",
    intro: "Datos de contacto y reglas de los pedidos.",
    schema: storeSettingsSchema,
    defaults: { reservationHours: "24", transferDiscountPercent: "0", lowStockThreshold: "2" },
    fields: [
      {
        name: "contactEmail",
        label: "Email de contacto",
        type: "text",
        optional: true,
        hint: "Se muestra en Contacto y recibe el aviso de cada pedido nuevo.",
      },
      {
        name: "whatsapp",
        label: "WhatsApp",
        type: "text",
        optional: true,
        hint: "Solo números, con código de país. Ej.: 5491122334455.",
      },
      {
        name: "pickupNote",
        label: "Retiro en persona",
        type: "text",
        optional: true,
        hint: "Zona y horarios. Se muestran al cliente que elige retirar.",
      },
      {
        name: "reservationHours",
        label: "Horas de reserva",
        type: "number",
        hint: "Cuánto se guarda el stock de un pedido sin pagar.",
      },
      {
        name: "transferDiscountPercent",
        label: "Descuento por transferencia (%)",
        type: "number",
        hint: "0 si no hay descuento.",
      },
      {
        name: "lowStockThreshold",
        label: "Aviso de stock bajo",
        type: "number",
        hint: "Un talle con esta cantidad o menos aparece en el inicio del panel. Cada producto puede tener el suyo.",
      },
    ],
  },
  bankTransfer: {
    id: "bankTransfer",
    title: "Datos para transferencias",
    intro: "Se muestran al cliente solo en la confirmación de su pedido.",
    schema: bankTransferSchema,
    defaults: {},
    fields: [
      { name: "holder", label: "Titular", type: "text" },
      { name: "bank", label: "Banco", type: "text", optional: true },
      { name: "alias", label: "Alias", type: "text" },
      { name: "cbu", label: "CBU", type: "text", hint: "22 números." },
      {
        name: "cuit",
        label: "CUIT",
        type: "text",
        optional: true,
        hint: "11 números, sin guiones.",
      },
    ],
  },
};

export function getSettingsDef(id: string): SettingsDef | null {
  return Object.hasOwn(SETTINGS, id) ? SETTINGS[id as SettingsId] : null;
}
