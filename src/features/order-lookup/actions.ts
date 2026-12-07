"use server";

import { headers } from "next/headers";
import { after } from "next/server";

import { notifyOrderLink } from "@/features/notifications/notify-order-link";
import { hashIp } from "@/features/withdrawal/repository";
import { verifyTurnstile } from "@/lib/turnstile";

import { findOrderForLink } from "./repository";
import { lookupSchema } from "./schema";

export type LookupState = {
  error: string | null;
  fieldErrors: Record<string, string>;
  done: boolean;
  values: Record<string, string>;
};

const field = (form: FormData, key: string) => {
  const v = form.get(key);
  return typeof v === "string" ? v : "";
};

/** «Seguir mi pedido»: manda el link al email del pedido. La respuesta es la misma exista o no. */
export async function requestOrderLink(_prev: LookupState, form: FormData): Promise<LookupState> {
  const values = { orderNumber: field(form, "orderNumber"), email: field(form, "email") };
  const fail = (error: string | null, fieldErrors: Record<string, string> = {}): LookupState => ({
    error,
    fieldErrors,
    done: false,
    values,
  });
  if (field(form, "website")) return fail("No pudimos procesar tu consulta. Probá de nuevo.");

  const parsed = lookupSchema.safeParse(values);
  if (!parsed.success) {
    const errors: Record<string, string> = {};
    for (const issue of parsed.error.issues) errors[String(issue.path[0])] ??= issue.message;
    return fail("Revisá los datos marcados.", errors);
  }

  const human = await verifyTurnstile(field(form, "cf-turnstile-response"));
  if (!human.ok) {
    if (human.reason === "misconfigured") console.error("Turnstile sin configurar en producción.");
    return fail(
      human.reason === "failed"
        ? "No pudimos verificar que sos una persona. Probá de nuevo."
        : "No pudimos procesar tu consulta ahora. Probá de nuevo en un minuto.",
    );
  }

  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() ?? "desconocida";
  let result;
  try {
    result = await findOrderForLink(parsed.data, hashIp(ip));
  } catch {
    return fail("No pudimos procesar tu consulta. Probá de nuevo en un momento.");
  }
  if (result.status === "limited") {
    return fail("Hiciste varias consultas seguidas. Esperá un rato o escribinos por WhatsApp.");
  }
  const { match } = result;
  if (match) after(() => notifyOrderLink({ to: parsed.data.email, ...match }));
  return { error: null, fieldErrors: {}, done: true, values: {} };
}
