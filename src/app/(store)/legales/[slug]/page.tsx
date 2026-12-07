import { pagesIn } from "@/features/pages/config";
import { GroupPage, pageMetadata } from "@/features/pages/components/public-page";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  return pagesIn("legales").some((p) => p.slug === slug)
    ? pageMetadata(slug)
    : { title: "Página no encontrada", robots: { index: false } };
}

export default function LegalesPage({ params }: Props) {
  return <GroupPage params={params} group="legales" />;
}
