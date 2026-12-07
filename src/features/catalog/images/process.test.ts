import sharp from "sharp";
import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

const { processImage } = await import("./process");

const png = (width: number, height: number) =>
  sharp({ create: { width, height, channels: 3, background: "#c33" } })
    .png()
    .toBuffer();

describe("processImage", () => {
  it("convierte a WebP y achica a 1600 px de lado mayor", async () => {
    const result = await processImage(await png(3200, 2000));
    expect(result).not.toBeNull();
    expect(result!.width).toBe(1600);
    expect(result!.height).toBe(1000);
    expect((await sharp(result!.buffer).metadata()).format).toBe("webp");
    expect(result!.blurDataUrl.startsWith("data:image/webp;base64,")).toBe(true);
  });
  it("no agranda fotos chicas", async () => {
    const result = await processImage(await png(300, 200));
    expect(result).toMatchObject({ width: 300, height: 200 });
  });
  it("rechaza lo que no es imagen aunque se llame .jpg", async () => {
    expect(await processImage(Buffer.from("<script>alert(1)</script>"))).toBeNull();
  });
  it("rechaza formatos no admitidos (gif)", async () => {
    const gif = await sharp({ create: { width: 4, height: 4, channels: 3, background: "#000" } })
      .gif()
      .toBuffer();
    expect(await processImage(gif)).toBeNull();
  });
});
