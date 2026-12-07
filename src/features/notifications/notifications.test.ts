import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

const env = vi.hoisted(() => ({
  key: "re_test" as string | undefined,
  from: "TRF <p@x.com>" as string | undefined,
}));
vi.mock("@/lib/env/server", () => ({
  getServerEnv: () => ({ RESEND_API_KEY: env.key, EMAIL_FROM: env.from }),
}));

const { sendEmail } = await import("./send-email");
const { orderReceivedEmail } = await import("./order-received");
const { withdrawalReceivedEmail } = await import("./withdrawal-received");

const mail = { to: "c@x.com", subject: "s", html: "<p>h</p>", text: "t", idempotencyKey: "k1" };
const reply = (ok: boolean) => vi.fn(async () => ({ ok }) as Response);

describe("sendEmail", () => {
  it("manda a Resend con la clave, el remitente y la clave de idempotencia", async () => {
    const fetcher = reply(true);
    expect(await sendEmail(mail, fetcher)).toBe("sent");
    const [url, init] = fetcher.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe("https://api.resend.com/emails");
    expect((init.headers as Record<string, string>).Authorization).toBe("Bearer re_test");
    expect((init.headers as Record<string, string>)["Idempotency-Key"]).toBe("k1");
    expect(JSON.parse(init.body as string)).toMatchObject({
      from: "TRF <p@x.com>",
      to: ["c@x.com"],
    });
  });
  it("sin configuración no envía nada ni lo simula", async () => {
    env.key = undefined;
    const fetcher = reply(true);
    expect(await sendEmail(mail, fetcher)).toBe("skipped");
    expect(fetcher).not.toHaveBeenCalled();
    env.key = "re_test";
  });
  it("informa el fallo sin lanzar", async () => {
    expect(await sendEmail(mail, reply(false))).toBe("failed");
    const boom = vi.fn(async () => {
      throw new Error("red");
    });
    expect(await sendEmail(mail, boom as unknown as typeof fetch)).toBe("failed");
  });
});

describe("orderReceivedEmail", () => {
  const base = {
    name: "Ana",
    number: "TRF-000007",
    total: 159000,
    paymentMethod: "bank_transfer" as const,
    link: "https://x.ar/pedido/abc",
    expiresAtMs: null,
  };
  it("incluye número, total y link, y no datos bancarios", () => {
    const { subject, text, html } = orderReceivedEmail(base);
    expect(subject).toContain("TRF-000007");
    expect(text).toContain("$ 159.000");
    expect(html).toContain("https://x.ar/pedido/abc");
    expect(text).not.toMatch(/CBU|alias/i);
  });
  it("escapa HTML en el nombre", () => {
    const { html } = orderReceivedEmail({ ...base, name: "<img src=x onerror=alert(1)>" });
    expect(html).not.toContain("<img");
    expect(html).toContain("&lt;img");
  });
});

describe("withdrawalReceivedEmail", () => {
  it("incluye el código y escapa el nombre", () => {
    const mail = withdrawalReceivedEmail({
      name: "<b>Ana</b>",
      orderNumber: "TRF-000001",
      code: "ARR-ABCDEFGH",
    });
    expect(mail.text).toContain("ARR-ABCDEFGH");
    expect(mail.html).not.toContain("<b>Ana");
    expect(mail.html).toContain("&lt;b&gt;Ana");
  });
});

describe("orderLinkEmail", () => {
  it("lleva el link y escapa el nombre", async () => {
    const { orderLinkEmail } = await import("./order-link");
    const mail = orderLinkEmail({
      name: "<i>Ana</i>",
      number: "TRF-000001",
      link: "https://x.com/pedido/abc",
    });
    expect(mail.text).toContain("https://x.com/pedido/abc");
    expect(mail.html).not.toContain("<i>Ana");
  });
});

describe("statusUpdateEmail", () => {
  const base = { name: "Ana", number: "TRF-000001", link: "https://x.com/pedido/abc" };
  it("avisa el envío con el seguimiento escapado", async () => {
    const { statusUpdateEmail } = await import("./status-update");
    const mail = statusUpdateEmail({
      ...base,
      status: "shipped",
      carrier: "<Andreani>",
      trackingCode: "A1",
    });
    expect(mail.subject).toContain("TRF-000001");
    expect(mail.text).toContain("<Andreani> · A1");
    expect(mail.html).toContain("&lt;Andreani&gt;");
  });
  it("el pago confirmado no lleva seguimiento", async () => {
    const { statusUpdateEmail } = await import("./status-update");
    expect(statusUpdateEmail({ ...base, status: "paid", carrier: "X" }).text).not.toContain(
      "Seguimiento",
    );
  });
});
