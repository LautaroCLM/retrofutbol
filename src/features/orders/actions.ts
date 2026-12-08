"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { after } from "next/server";

import { notifyOrderCreated } from "@/features/notifications/notify-order-created";
import { notifyOwnerNewOrder } from "@/features/notifications/notify-owner-new-order";
import { CATALOG_TAG } from "@/features/storefront/catalog-tag";
import { verifyTurnstile } from "@/lib/turnstile";

import { createOrder } from "./create-order";
import { checkoutSchema } from "./schemas";

export type PlaceOrderState = {
  error: string | null;
  fieldErrors: Record<string, string>;
  /** Hay camisetas cuya disponibilidad cambió: el cliente debe revisar su bolsa. */
  stockChanged: boolean;
};

const GENERIC = "No pudimos crear tu pedido. Probá de nuevo en un momento.";
const fail = (error: string, fieldErrors: Record<string, string> = {}, stockChanged = false) => ({
  error,
  fieldErrors,
  stockChanged,
});

const field = (form: FormData, key: string) => {
  const value = form.get(key);
  return typeof value === "string" ? value : "";
};

/** Finalizar la compra. Público: valida todo de nuevo y calcula los precios en el servidor. */
export async function placeOrder(_prev: PlaceOrderState, form: FormData): Promise<PlaceOrderState> {
  // Campo trampa: un humano no lo ve; un bot que rellena todo, sí. Se responde como si fuera un error común.
  if (field(form, "website")) return fail(GENERIC);

  let items: unknown = [];
  try {
    items = JSON.parse(field(form, "cart"));
  } catch {
    return fail("Tu bolsa no se pudo leer. Volvé a la bolsa e intentá de nuevo.");
  }

  const hasAddress = field(form, "street").trim() !== "";
  const parsed = checkoutSchema.safeParse({
    requestId: field(form, "requestId"),
    items,
    contact: {
      name: field(form, "name"),
      email: field(form, "email"),
      phone: field(form, "phone"),
    },
    shippingMethodId: field(form, "shippingMethodId"),
    address: hasAddress
      ? {
          street: field(form, "street"),
          number: field(form, "number"),
          floor: field(form, "floor"),
          city: field(form, "city"),
          province: field(form, "province"),
          postalCode: field(form, "postalCode"),
        }
      : null,
    paymentMethod: field(form, "paymentMethod"),
    notes: field(form, "notes"),
  });
  if (!parsed.success) {
    const errors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const [first, second] = issue.path;
      const key = first === "contact" || first === "address" ? String(second) : String(first);
      errors[key] ??= issue.message;
    }
    return fail("Revisá los datos marcados.", errors);
  }

  // El token de Turnstile vale una sola vez: se verifica recién con los datos ya validados.
  const human = await verifyTurnstile(field(form, "cf-turnstile-response"));
  if (!human.ok) {
    if (human.reason === "misconfigured") console.error("Turnstile sin configurar en producción.");
    return fail(
      human.reason === "failed"
        ? "No pudimos verificar que sos una persona. Probá de nuevo."
        : "No pudimos verificar tu pedido en este momento. Probá de nuevo en un minuto.",
    );
  }

  let result;
  try {
    result = await createOrder(parsed.data);
  } catch {
    return fail(GENERIC);
  }
  if (!result.ok) return fail(result.error, {}, Boolean(result.problems));

  updateTag(CATALOG_TAG); // el stock cambió
  if (result.created && result.total !== null) {
    const { contact, paymentMethod } = parsed.data;
    // Después de responder: el email no demora ni puede romper la confirmación.
    after(() => notifyOwnerNewOrder(result.orderId));
    after(() =>
      notifyOrderCreated({
        to: contact.email,
        name: contact.name,
        number: result.number,
        token: result.token,
        total: result.total!,
        paymentMethod,
        expiresAtMs: result.expiresAtMs,
      }),
    );
  }
  redirect(`/pedido/${result.token}`);
}
