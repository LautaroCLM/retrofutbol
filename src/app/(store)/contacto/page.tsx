import type { CSSProperties } from "react";
import { connection } from "next/server";
import { Suspense } from "react";

import { SocialButton } from "@/components/store/social-button";
import { getContactInfo } from "@/features/contact/queries";
import { INSTAGRAM, WHATSAPP } from "@/lib/social";

export const metadata = { title: "Contacto" };

export default function ContactoPage() {
  return (
    <section className="mx-auto grid max-w-xl gap-6 px-3 pt-8 pb-16">
      <h1 className="entrada display text-display-lg">Contacto</h1>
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
    <dl className="cascada grid gap-4" style={{ "--desde": 1 } as CSSProperties}>
      <div>
        <dt className="font-bold">Instagram</dt>
        <dd className="mt-1 flex items-center gap-3">
          <SocialButton red="instagram" />
          <a href={INSTAGRAM.url} className="underline" target="_blank" rel="noopener noreferrer">
            {INSTAGRAM.handle}
          </a>
        </dd>
      </div>
      <div>
        <dt className="font-bold">WhatsApp</dt>
        <dd className="mt-1 flex flex-wrap items-center gap-3">
          <SocialButton red="whatsapp" href={whatsapp ? `https://wa.me/${whatsapp}` : undefined} />
          <a
            href={whatsapp ? `https://wa.me/${whatsapp}` : WHATSAPP.url}
            className="underline"
            target="_blank"
            rel="noopener noreferrer"
          >
            {WHATSAPP.display}
          </a>
          <a
            href={WHATSAPP.catalogUrl}
            className="underline"
            target="_blank"
            rel="noopener noreferrer"
          >
            Ver el catálogo
          </a>
        </dd>
      </div>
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
