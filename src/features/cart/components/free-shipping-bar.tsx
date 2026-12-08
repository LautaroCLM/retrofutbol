import { Icon } from "@/components/ui/icon";
import { formatPrice } from "@/lib/format";

import { freeShippingProgress, type FreeShipping } from "../free-shipping";

/** «Te faltan $X para el envío gratis», con una barra que se llena a medida que suma la bolsa. */
export function FreeShippingBar({ subtotal, offer }: { subtotal: number; offer: FreeShipping }) {
  const { missing, percent, reached } = freeShippingProgress(subtotal, offer.threshold);
  const method = offer.methodName ? ` con «${offer.methodName}»` : "";
  return (
    <div className="grid gap-2 rounded-chapa bg-cream-100 p-3">
      <p role="status" className="flex items-start gap-2 text-sm font-semibold">
        <Icon name="camion" size="sm" className="mt-0.5 shrink-0" />
        <span>
          {reached ? (
            <>¡Tenés envío gratis{method}!</>
          ) : (
            <>
              Te faltan <span className="whitespace-nowrap">{formatPrice(missing)}</span> para el
              envío gratis
              {method}.
            </>
          )}
        </span>
      </p>
      <div aria-hidden="true" className="h-1.5 overflow-hidden rounded-full bg-cream-200">
        <div
          className="h-full origin-left rounded-full bg-signature transition-[width] duration-[var(--dur-base)] ease-out"
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}
