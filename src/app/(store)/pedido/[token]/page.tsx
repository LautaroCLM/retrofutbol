import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";

import { OrderConfirmation } from "@/features/orders/components/order-confirmation";
import {
  getBankDetails,
  getCheckoutOptions,
  getOrderByToken,
  getWhatsapp,
} from "@/features/orders/queries";

// Página privada por link secreto: no se indexa ni se guarda en cachés compartidas.
export const metadata: Metadata = { title: "Tu pedido", robots: { index: false, follow: false } };

type Props = { params: Promise<{ token: string }> };

export default function PedidoPage({ params }: Props) {
  return (
    <Suspense fallback={<div className="min-h-[60dvh]" aria-busy="true" />}>
      <Order params={params} />
    </Suspense>
  );
}

async function Order({ params }: Props) {
  await connection();
  const order = await getOrderByToken((await params).token);
  if (!order) notFound();
  const [bank, whatsapp, options] = await Promise.all([
    order.paymentMethod === "bank_transfer" ? getBankDetails() : null,
    getWhatsapp(),
    getCheckoutOptions(),
  ]);
  return (
    <OrderConfirmation
      order={order}
      bank={bank}
      whatsapp={whatsapp}
      pickupNote={options.pickupNote}
    />
  );
}
