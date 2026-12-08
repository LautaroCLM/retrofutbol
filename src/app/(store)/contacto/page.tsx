import { connection } from "next/server";
import { Suspense } from "react";

import { InstagramButton } from "@/components/store/instagram-button";
import { getContactInfo } from "@/features/contact/queries";
import { INSTAGRAM } from "@/lib/social";

export const metadata = { title: "Contacto" };

export default function ContactoPage() {
  return (
    <section className="mx-auto grid max-w-xl gap-6 px-3 pt-8 pb-16">
      <h1 className="display text-display-lg">Contacto</h1>
      <Suspense fallback={<div className="min-h-32" aria-busy="true" />}>
        <Info />
      </Suspense>
    </section>
  );
}

async function Info() {
  await connection();
  const { email, whatsapp, pickupNote } = await getContactInfo();
  return (
    <dl className="grid gap-4">
      <div>
        <dt className="font-bold">Instagram</dt>
        <dd className="mt-1 flex items-center gap-3">
          <InstagramButton />
          <a href={INSTAGRAM.url} className="underline" target="_blank" rel="noopener noreferrer">
            {INSTAGRAM.handle}
          </a>
        </dd>
      </div>
      {whatsapp ? (
        <div>
          <dt className="font-bold">WhatsApp</dt>
          <dd>
            <a
              href={`https://wa.me/${whatsapp}`}
              className="underline"
              target="_blank"
              rel="noopener noreferrer"
            >
              Escribinos
            </a>
          </dd>
        </div>
      ) : null}
      {email ? (
        <div>
          <dt className="font-bold">Email</dt>
          <dd>
            <a href={`mailto:${email}`} className="underline">
              {email}
            </a>
          </dd>
        </div>
      ) : null}
      {pickupNote ? (
        <div>
          <dt className="font-bold">Retiro en persona</dt>
          <dd>{pickupNote}</dd>
        </div>
      ) : null}
    </dl>
  );
}
