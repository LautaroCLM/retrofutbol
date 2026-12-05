import type { Metadata } from "next";

import "./globals.css";

export const metadata: Metadata = {
  title: "Todo Retro Fútbol",
  description: "Camisetas retro de clubes y selecciones.",
};

// Las tipografías y los tokens del sistema de diseño (DESIGN.md) entran en la Etapa 3.1.
export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es-AR">
      <body>{children}</body>
    </html>
  );
}
