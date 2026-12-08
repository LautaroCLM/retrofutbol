"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";

import { requireStaff } from "@/features/auth/staff";
import { verifyTurnstile } from "@/lib/turnstile";

import { hashIp, markAlertsNotified, subscribeStockAlert } from "./repository";
import { stockAlertSchema } from "./schema";

export type StockAlertState = {
  error: string | null;
  fieldErrors: Record<string, string>;
  done: { email: string; sizeLabel: string } | null;
};

const field = (form: FormData, key: string) => {
  const v = form.get(key);
  return typeof v === "string" ? v : "";
};

/** «Avisame cuando vuelva»: público, validado en el servidor y con límite por frecuencia. */
export async function requestStockAlert(
  _prev: StockAlertState,
  form: FormData,
): Promise<StockAlertState> {
  const fail = (error: string | null, fieldErrors: Record<string, string> = {}) => ({
    error,
    fieldErrors,
    done: null,
  });
  // Campo trampa para bots.
  if (field(form, "website")) return fail("No pudimos anotar tu pedido. Probá de nuevo.");

  const parsed = stockAlertSchema.safeParse({
    productId: field(form, "productId"),
    variantId: field(form, "variantId"),
    email: field(form, "email"),
  });
  if (!parsed.success) {
    const errors: Record<string, string> = {};
    for (const issue of parsed.error.issues) errors[String(issue.path[0])] ??= issue.message;
    return fail(null, errors);
  }

  const human = await verifyTurnstile(field(form, "cf-turnstile-response"));
  if (!human.ok) {
    if (human.reason === "misconfigured") console.error("Turnstile sin configurar en producción.");
    return fail(
      human.reason === "failed"
        ? "No pudimos verificar que sos una persona. Probá de nuevo."
        : "No pudimos anotar tu pedido ahora. Probá de nuevo en un minuto.",
    );
  }

  const forwarded =
    (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() ?? "desconocida";
  let result;
  try {
    result = await subscribeStockAlert(parsed.data, hashIp(forwarded));
  } catch {
    return fail("No pudimos anotar tu pedido. Probá de nuevo en un momento.");
  }
  if (!result.ok) {
    return fail(
      {
        rate_limited: "Recibimos muchos pedidos desde tu conexión. Probá más tarde.",
        not_found: "Ese talle ya no está disponible en esta camiseta.",
        in_stock: "¡Ese talle ya volvió! Recargá la página para comprarlo.",
      }[result.reason],
    );
  }
  revalidatePath("/admin/stock/avisos");
  revalidatePath("/admin/stock");
  return {
    error: null,
    fieldErrors: {},
    done: { email: parsed.data.email, sizeLabel: result.sizeLabel },
  };
}

/** El equipo avisó por su cuenta (WhatsApp, email a mano) y lo saca de la lista. */
export async function markStockAlertsHandled(form: FormData) {
  const staff = await requireStaff();
  const ids = form.getAll("id").filter((v): v is string => typeof v === "string");
  const valid = ids.filter((id) => /^[a-f0-9]{32}$/.test(id)).slice(0, 200);
  if (valid.length === 0) return;
  await markAlertsNotified(valid, staff.userId);
  revalidatePath("/admin/stock/avisos");
  revalidatePath("/admin/stock");
}
