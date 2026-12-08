import type { Metadata } from "next";
import { Suspense } from "react";

import { HomeSections } from "@/features/storefront/components/home-sections";

export const metadata: Metadata = {
  title: { absolute: "Todo Retro Fútbol · Camisetas de fútbol retro" },
  description:
    "Camisetas de fútbol retro de clubes y selecciones de todas las épocas, con envío a todo el país.",
  alternates: { canonical: "/" },
};

export default function Home() {
  return (
    <Suspense fallback={<div className="min-h-dvh" aria-busy="true" />}>
      <HomeSections />
    </Suspense>
  );
}
