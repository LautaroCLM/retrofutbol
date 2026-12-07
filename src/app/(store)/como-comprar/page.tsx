import { PublicPage, pageMetadata } from "@/features/pages/components/public-page";

export const generateMetadata = () => pageMetadata("como-comprar");

export default function ComoComprarPage() {
  return <PublicPage slug="como-comprar" />;
}
