import { beforeEach, describe, expect, it } from "vitest";

import { adminDb } from "@/lib/firebase/admin";

import { createWithdrawal, hashIp, MAX_PER_EMAIL_PER_DAY } from "./repository";
import type { WithdrawalInput } from "./schema";

const PROJECT = "demo-integracion";

beforeEach(async () => {
  const host = process.env.FIRESTORE_EMULATOR_HOST;
  await fetch(`http://${host}/emulator/v1/projects/${PROJECT}/databases/(default)/documents`, {
    method: "DELETE",
  });
});

const input = (over: Partial<WithdrawalInput> = {}): WithdrawalInput => ({
  orderNumber: "TRF-000001",
  fullName: "Ana Prueba",
  email: "ana@prueba.com",
  phone: null,
  reason: null,
  ...over,
});

describe("createWithdrawal", () => {
  it("registra la solicitud con código y marca si el pedido existe", async () => {
    await adminDb().doc("orders/o1").set({ number: "TRF-000001" });
    const real = await createWithdrawal(input(), hashIp("1.1.1.1"));
    const fake = await createWithdrawal(
      input({ orderNumber: "TRF-999999", email: "b@x.com" }),
      hashIp("2.2.2.2"),
    );
    expect(real.ok && fake.ok).toBe(true);
    if (!real.ok || !fake.ok) return;
    const a = await adminDb().doc(`withdrawalRequests/${real.code}`).get();
    const b = await adminDb().doc(`withdrawalRequests/${fake.code}`).get();
    expect(a.get("orderFound")).toBe(true);
    expect(a.get("orderId")).toBe("o1");
    expect(b.get("orderFound")).toBe(false);
    expect(a.get("ipHash")).not.toContain("1.1.1.1");
  });

  it("limita las solicitudes por email", async () => {
    for (let i = 0; i < MAX_PER_EMAIL_PER_DAY; i++) {
      expect((await createWithdrawal(input(), hashIp(`3.3.3.${i}`))).ok).toBe(true);
    }
    expect(await createWithdrawal(input(), hashIp("3.3.3.9"))).toEqual({
      ok: false,
      reason: "rate_limited",
    });
  });

  it("limita las solicitudes por IP", async () => {
    for (let i = 0; i < 5; i++) {
      expect((await createWithdrawal(input({ email: `u${i}@x.com` }), hashIp("4.4.4.4"))).ok).toBe(
        true,
      );
    }
    expect((await createWithdrawal(input({ email: "otro@x.com" }), hashIp("4.4.4.4"))).ok).toBe(
      false,
    );
  });
});
