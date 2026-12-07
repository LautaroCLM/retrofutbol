import Link from "next/link";
import { notFound } from "next/navigation";

import { requireStaff } from "@/features/auth/staff";
import { getPageDef } from "@/features/pages/config";
import { PageForm } from "@/features/pages/components/page-form";
import { getPage } from "@/features/pages/repository";

export const instant = false;

export const metadata = { title: "Editar página" };

export default async function EditarPaginaPage({ params }: { params: Promise<{ slug: string }> }) {
  await requireStaff();
  const def = getPageDef((await params).slug);
  if (!def) notFound();
  const page = await getPage(def.slug);
  return (
    <>
      <Link href="/admin/paginas" className="mb-4 inline-block font-semibold">
        ← Páginas
      </Link>
      <h1 className="mb-6 text-admin-h1 font-bold">{def.title}</h1>
      <PageForm
        slug={def.slug}
        initial={{
          title: page?.title ?? def.title,
          body: page?.body ?? "",
          isPublished: page?.isPublished ?? false,
        }}
      />
    </>
  );
}
