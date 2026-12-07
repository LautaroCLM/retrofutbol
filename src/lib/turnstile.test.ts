import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

const env = vi.hoisted(() => ({ secret: "s3cret" as string | undefined }));
vi.mock("@/lib/env/server", () => ({
  getServerEnv: () => ({ TURNSTILE_SECRET_KEY: env.secret }),
}));

const { verifyTurnstile } = await import("./turnstile");

const reply = (body: unknown, ok = true) =>
  vi.fn(async () => ({ ok, json: async () => body }) as Response);

afterEach(() => {
  env.secret = "s3cret";
  vi.unstubAllEnvs();
});

describe("verifyTurnstile", () => {
  it("acepta un token que Cloudflare aprueba y manda el secreto en el cuerpo", async () => {
    const fetcher = reply({ success: true });
    expect(await verifyTurnstile("tok", fetcher)).toEqual({ ok: true });
    const body = (fetcher.mock.calls[0] as unknown as [string, RequestInit])[1]
      .body as URLSearchParams;
    expect(body.get("secret")).toBe("s3cret");
    expect(body.get("response")).toBe("tok");
  });
  it("rechaza si Cloudflare dice que no", async () => {
    expect(await verifyTurnstile("tok", reply({ success: false }))).toEqual({
      ok: false,
      reason: "failed",
    });
  });
  it("rechaza sin token sin llamar a Cloudflare", async () => {
    const fetcher = reply({ success: true });
    expect(await verifyTurnstile("", fetcher)).toEqual({ ok: false, reason: "failed" });
    expect(fetcher).not.toHaveBeenCalled();
  });
  it("informa 'no disponible' si Cloudflare falla o no responde", async () => {
    expect(await verifyTurnstile("tok", reply({}, false))).toEqual({
      ok: false,
      reason: "unavailable",
    });
    const boom = vi.fn(async () => {
      throw new Error("red");
    });
    expect(await verifyTurnstile("tok", boom as unknown as typeof fetch)).toEqual({
      ok: false,
      reason: "unavailable",
    });
  });
  it("sin secreto: en producción falla cerrado, en desarrollo se omite", async () => {
    env.secret = undefined;
    vi.stubEnv("NODE_ENV", "production");
    expect(await verifyTurnstile("tok")).toEqual({ ok: false, reason: "misconfigured" });
    vi.stubEnv("NODE_ENV", "development");
    expect(await verifyTurnstile("tok")).toEqual({ ok: true });
  });
});
