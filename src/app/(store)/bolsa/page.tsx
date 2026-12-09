import type { Metadata } from "next";

import { BagView } from "@/features/cart/components/bag-view";

export const metadata: Metadata = { title: "Tu bolsa", robots: { index: false } };

export default function BolsaPage() {
  return (
    <div className="cascada mx-auto max-w-[var(--container-max)] px-3 pb-16 lg:px-8">
      <h1 className="display py-6 text-display-lg">Tu bolsa</h1>
      <BagView />
    </div>
  );
}
