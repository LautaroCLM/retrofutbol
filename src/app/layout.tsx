import type { Metadata, Viewport } from "next";

import { getPublicEnv } from "@/lib/env/public";
import { fontVariables } from "@/lib/fonts";

import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(getPublicEnv().NEXT_PUBLIC_SITE_URL),
  title: { default: "Todo Retro Fútbol", template: "%s · Todo Retro Fútbol" },
  description: "Camisetas retro de clubes y selecciones.",
};

// viewport-fit=cover: la barra inferior del celular respeta la zona del gesto de inicio.
export const viewport: Viewport = { viewportFit: "cover", themeColor: "#ffffff" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es-AR" className={fontVariables}>
      <body>{children}</body>
    </html>
  );
}
