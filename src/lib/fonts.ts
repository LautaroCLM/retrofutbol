import { Afacad_Flux, Radio_Canada_Big, Source_Code_Pro } from "next/font/google";

export const radioCanada = Radio_Canada_Big({
  subsets: ["latin"],
  variable: "--font-radio-canada",
  display: "swap",
});

export const afacad = Afacad_Flux({
  subsets: ["latin"],
  variable: "--font-afacad",
  display: "swap",
  adjustFontFallback: false,
});

export const sourceCode = Source_Code_Pro({
  subsets: ["latin"],
  variable: "--font-source-code",
  display: "swap",
});

export const fontVariables = [radioCanada, afacad, sourceCode]
  .map((font) => font.variable)
  .join(" ");
