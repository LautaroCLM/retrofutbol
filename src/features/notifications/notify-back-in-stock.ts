import "server-only";

import { markAlertsNotified, pendingAlertsFor } from "@/features/stock-alerts/repository";
import { getPublicEnv } from "@/lib/env/public";

import { backInStockEmail } from "./back-in-stock";
import { sendEmail } from "./send-email";

/**
 * Avisa a quienes esperaban este talle. Solo se marcan como avisados los emails que salieron:
 * sin Resend configurado quedan pendientes y el equipo los ve en el panel. Nunca lanza.
 */
export async function notifyBackInStock(productId: string, variantId: string) {
  try {
    const alerts = await pendingAlertsFor(productId, variantId);
    const sent: string[] = [];
    for (const alert of alerts) {
      const result = await sendEmail({
        to: alert.email,
        ...backInStockEmail({
          productName: alert.productName,
          sizeLabel: alert.sizeLabel,
          url: `${getPublicEnv().NEXT_PUBLIC_SITE_URL}/catalogo/${productId}`,
        }),
        idempotencyKey: `stock-alert/${alert.id}/${variantId}`,
      });
      if (result === "sent") sent.push(alert.id);
      else if (result === "failed") console.error(`No se pudo enviar el aviso ${alert.id}.`);
    }
    if (sent.length) await markAlertsNotified(sent, "email");
  } catch (error) {
    console.error("No se pudieron procesar los avisos de reposición.", error);
  }
}
