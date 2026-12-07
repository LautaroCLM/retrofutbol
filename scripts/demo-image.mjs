// Dibuja una camiseta plana con la leyenda «EJEMPLO» y la guarda como WebP.
import sharp from "sharp";

export async function shirtImage(color, stripe, year) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="1500" viewBox="0 0 1200 1500">
  <rect width="1200" height="1500" fill="#f4efe2"/>
  <path d="M420 250 L190 390 L290 610 L370 570 L370 1220 L830 1220 L830 570 L910 610 L1010 390 L780 250 C740 340 460 340 420 250 Z"
        fill="${color}" stroke="#111" stroke-width="10" stroke-linejoin="round"/>
  <rect x="540" y="325" width="120" height="890" fill="${stripe}"/>
  <text x="600" y="1360" text-anchor="middle" font-family="Arial, sans-serif" font-size="80" font-weight="bold" fill="#111">EJEMPLO ${year}</text>
</svg>`;
  const buffer = await sharp(Buffer.from(svg)).webp({ quality: 85 }).toBuffer();
  const blur = await sharp(buffer).resize(12).webp({ quality: 40 }).toBuffer();
  return { buffer, blurDataUrl: `data:image/webp;base64,${blur.toString("base64")}` };
}
