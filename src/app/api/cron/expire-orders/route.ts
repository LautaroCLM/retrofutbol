import { timingSafeEqual } from "node:crypto";

import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";

import { expirePendingOrders } from "@/features/orders/expire-orders";
import { CATALOG_TAG } from "@/features/storefront/catalog-tag";

function authorized(header: string | null) {
  const secret = process.env.CRON_SECRET;
  if (!secret || secret.length < 16 || !header) return false;
  const a = Buffer.from(header);
  const b = Buffer.from(`Bearer ${secret}`);
  return a.length === b.length && timingSafeEqual(a, b);
}

/** Lo invoca Vercel Cron con `Authorization: Bearer $CRON_SECRET`. Sin secreto configurado, no corre. */
export async function GET(request: Request) {
  if (!authorized(request.headers.get("authorization"))) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }
  const result = await expirePendingOrders();
  if (result.expired > 0) revalidateTag(CATALOG_TAG, { expire: 0 }); // volvió stock a la tienda
  return NextResponse.json(result);
}
