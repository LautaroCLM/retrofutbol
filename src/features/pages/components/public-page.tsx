import type { CSSProperties } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";

import { getWhatsapp } from "@/features/orders/queries";

import { getPageDef, pagesIn } from "../config";
import { getPage } from "../repository";
import { PageBody } from "./page-body";

export async function pageMetadata(slug: string): Promise<Metadata> {
  const def = getPageDef(slug);
  if (!def) return { title: "Página no encontrada", robots: { index: false } };
  await connection();
  const page = await getPage(slug);
  if (!page?.isPublished) return { title: def.title, robots: { index: false } };
  return { title: page.title, alternates: { canonical: def.path } };
}

const fallback = <div className="min-h-[60dvh]" aria-busy="true" />;

/** Página institucional fija (ej. «Cómo comprar»). */
export function PublicPage({ slug }: { slug: string }) {
  return (
    <Suspense fallback={fallback}>
      <Content slug={slug} />
    </Suspense>
  );
}

/** Página de /ayuda o /legales: el `slug` llega como dato de la ruta, así que se lee dentro del Suspense. */
export function GroupPage({
  params,
  group,
}: {
  params: Promise<{ slug: string }>;
  group: "ayuda" | "legales";
}) {
  return (
    <Suspense fallback={fallback}>
      <GroupContent params={params} group={group} />
    </Suspense>
  );
}

async function GroupContent({
  params,
  group,
}: {
  params: Promise<{ slug: string }>;
  group: "ayuda" | "legales";
}) {
  const { slug } = await params;
  if (!pagesIn(group).some((p) => p.slug === slug)) notFound();
  return <Content slug={slug} />;
}

/** Si todavía no se publicó el texto, lo dice: no se inventa contenido. */

async function Content({ slug }: { slug: string }) {
  await connection();
  const def = getPageDef(slug)!;
  const page = await getPage(slug);
  const published = page?.isPublished ? page : null;
  const whatsapp = published ? null : await getWhatsapp();
  return (
    <article className="mx-auto grid max-w-2xl gap-6 px-3 pt-8 pb-16">
      <h1 className="entrada display text-display-lg">{published?.title ?? def.title}</h1>
      {published ? (
        <PageBody
          body={published.body}
          className="cascada"
          style={{ "--desde": 1 } as CSSProperties}
        />
      ) : (
        <p className="entrada" style={{ "--orden": 1 } as CSSProperties}>
          Estamos terminando de preparar esta información.
          {whatsapp ? (
            <>
              {" "}
              Mientras tanto, escribinos por{" "}
              <a href={`https://wa.me/${whatsapp}`} className="font-bold underline">
                WhatsApp
              </a>
              .
            </>
          ) : null}
        </p>
      )}
    </article>
  );
}
