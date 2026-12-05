import { Big_Shoulders, Big_Shoulders_Stencil, Hanken_Grotesk } from "next/font/google";

// Big Shoulders se distribuye con eje "opsz": el corte Display se obtiene con opsz 72 (ver styles/base.css).
export const bigShoulders = Big_Shoulders({
  subsets: ["latin"],
  axes: ["opsz"],
  variable: "--font-big-shoulders",
  display: "swap",
  // Next no tiene métricas de reemplazo para Big Shoulders: se usa el fallback declarado en theme.css.
  adjustFontFallback: false,
});

export const bigShouldersStencil = Big_Shoulders_Stencil({
  subsets: ["latin"],
  axes: ["opsz"],
  variable: "--font-big-shoulders-stencil",
  display: "swap",
  adjustFontFallback: false,
});

export const hankenGrotesk = Hanken_Grotesk({
  subsets: ["latin"],
  variable: "--font-hanken-grotesk",
  display: "swap",
});

export const fontVariables = [bigShoulders, bigShouldersStencil, hankenGrotesk]
  .map((font) => font.variable)
  .join(" ");
