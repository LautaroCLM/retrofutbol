"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { after } from "next/server";

import { requireStaff } from "@/features/auth/staff";
import { notifyWithdrawalReceived } from "@/features/notifications/notify-withdrawal";
import { verifyTurnstile } from "@/lib/turnstile";

import { markHandled } from "./admin";
import { createWithdrawal, hashIp } from "./repository";
import { withdrawalSchema } from "./schema";

export type WithdrawalState = {
  error: string | null;
  fieldErrors: Record<string, string>;
  code: string | null;
  values: Record<string, string>;
};

const field = (form: FormData, key: string) => {
  const v = form.get(key);
  return typeof v === "string" ? v : "";
};

/** Botón de arrepentimiento (Res. SCI 424/2020). Público: valida en el servidor, limita la frecuencia y devuelve un código. */
export async function submitWithdrawal(
  _prev: WithdrawalState,
  form: FormData,
): Promise<WithdrawalState> {
  const values = Object.fromEntries(
    ["orderNumber", "fullName", "email", "phone", "reason"].map((k) => [k, field(form, k)]),
  );
  const fail = (error: string | null, fieldErrors: Record<string, string> = {}) => ({
    error,
    fieldErrors,
    code: null,
    values,
  });
  // Campo trampa para bots.
  if (field(form, "website")) return fail("No pudimos registrar tu solicitud. Probá de nuevo.");

  const parsed = withdrawalSchema.safeParse(values);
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
        : "No pudimos registrar tu solicitud ahora. Probá de nuevo en un minuto.",
    );
  }

  const forwarded =
    (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() ?? "desconocida";
  let result;
  try {
    result = await createWithdrawal(parsed.data, hashIp(forwarded));
  } catch {
    return fail("No pudimos registrar tu solicitud. Probá de nuevo en un momento.");
  }
  if (!result.ok) {
    return fail(
      "Recibimos varias solicitudes tuyas. Escribinos por WhatsApp o email así te ayudamos.",
    );
  }

  const { email, fullName, orderNumber } = parsed.data;
  after(() =>
    notifyWithdrawalReceived({ to: email, name: fullName, orderNumber, code: result.code }),
  );
  revalidatePath("/admin/arrepentimientos");
  return { error: null, fieldErrors: {}, code: result.code, values: {} };
}

/** El equipo marca la solicitud como atendida. */
export async function markWithdrawalHandled(form: FormData) {
  const staff = await requireStaff();
  const code = field(form, "code");
  if (!/^ARR-[A-Z0-9]{8}$/.test(code)) return;
  await markHandled(code, staff.userId);
  revalidatePath("/admin/arrepentimientos");
}
