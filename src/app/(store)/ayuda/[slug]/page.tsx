import { pagesIn } from "@/features/pages/config";
import { GroupPage, pageMetadata } from "@/features/pages/components/public-page";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  return pagesIn("ayuda").some((p) => p.slug === slug)
    ? pageMetadata(slug)
    : { title: "Página no encontrada", robots: { index: false } };
}

export default function AyudaPage({ params }: Props) {
  return <GroupPage params={params} group="ayuda" />;
}
