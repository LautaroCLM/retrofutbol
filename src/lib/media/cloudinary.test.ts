import { describe, expect, it, vi } from "vitest";

import {
  cloudinaryUrl,
  deleteFromCloudinary,
  isCloudinaryPath,
  sign,
  uploadToCloudinary,
} from "./cloudinary";

const config = { cloudName: "demo", apiKey: "123", apiSecret: "secreto" };
const ok = () => vi.fn(async () => new Response("{}", { status: 200 }));

describe("cloudinary", () => {
  it("firma los parámetros ordenados (ejemplo de la documentación)", () => {
    expect(sign({ timestamp: "1315060510", public_id: "sample_image" }, "abcd")).toBe(
      "b4ad47fb4e25c7bf5f92a20089f9db59bc302313",
    );
  });
  it("reconoce sus archivos y arma la URL pública", () => {
    expect(isCloudinaryPath("products/boca/cld-1.webp")).toBe(true);
    expect(isCloudinaryPath("products/boca/1.webp")).toBe(false);
    expect(cloudinaryUrl("demo", "products/boca/cld-1.webp")).toBe(
      "https://res.cloudinary.com/demo/image/upload/products/boca/cld-1.webp",
    );
  });
  it("sube firmado y nunca manda el secreto", async () => {
    const fetcher = ok();
    await uploadToCloudinary(config, "products/boca/cld-1.webp", Buffer.from("x"), fetcher);
    const [url, init] = fetcher.mock.calls[0] as unknown as [string, RequestInit];
    const body = init.body as FormData;
    expect(url).toBe("https://api.cloudinary.com/v1_1/demo/image/upload");
    expect(body.get("public_id")).toBe("products/boca/cld-1");
    expect(body.get("signature")).toMatch(/^[0-9a-f]{40}$/);
    expect([...body.values()]).not.toContain("secreto");
  });
  it("borra e informa los errores", async () => {
    const fetcher = vi.fn(async () => new Response("no", { status: 401 }));
    await expect(deleteFromCloudinary(config, "products/a/cld-1.webp", fetcher)).rejects.toThrow(
      "401",
    );
  });
});
