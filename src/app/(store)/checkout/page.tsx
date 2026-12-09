import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";

import { CheckoutForm } from "@/features/orders/components/checkout-form";
import { getCheckoutOptions } from "@/features/orders/queries";
import { getPublicEnv } from "@/lib/env/public";

export const metadata: Metadata = { title: "Finalizar compra", robots: { index: false } };

export default function CheckoutPage() {
  return (
    <div className="cascada mx-auto max-w-[var(--container-max)] px-3 pb-16 lg:px-8">
      <h1 className="display py-6 text-display-lg">Finalizar compra</h1>
      <Suspense fallback={<div className="min-h-[40dvh]" aria-busy="true" />}>
        <Options />
      </Suspense>
    </div>
  );
}

async function Options() {
  await connection();
  const siteKey = getPublicEnv().NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? null;
  return <CheckoutForm options={await getCheckoutOptions()} turnstileSiteKey={siteKey} />;
}
