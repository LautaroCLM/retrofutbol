import { beforeEach, describe, expect, it } from "vitest";

import { adminDb } from "@/lib/firebase/admin";

import { findOrderForLink, MAX_PER_EMAIL_PER_HOUR } from "./repository";

beforeEach(async () => {
  const host = process.env.FIRESTORE_EMULATOR_HOST;
  await fetch(
    `http://${host}/emulator/v1/projects/demo-integracion/databases/(default)/documents`,
    { method: "DELETE" },
  );
  await adminDb().doc("orders/o1").set({
    number: "TRF-000001",
    contactEmail: "ana@prueba.com",
    contactName: "Ana",
    accessToken: "token-secreto",
  });
});

const ask = (orderNumber: string, email: string, ip = "ip-1") =>
  findOrderForLink({ orderNumber, email }, ip);

describe("findOrderForLink", () => {
  it("devuelve el token solo si número y email coinciden", async () => {
    expect(await ask("TRF-000001", "ana@prueba.com")).toMatchObject({
      status: "done",
      match: { token: "token-secreto", name: "Ana" },
    });
    expect(await ask("TRF-000001", "otra@prueba.com", "ip-2")).toEqual({
      status: "done",
      match: null,
    });
    expect(await ask("TRF-000099", "ana@prueba.com", "ip-3")).toEqual({
      status: "done",
      match: null,
    });
  });

  it("limita los intentos por email, acierten o no", async () => {
    for (let i = 0; i < MAX_PER_EMAIL_PER_HOUR; i++) {
      expect((await ask(`TRF-00009${i}`, "ana@prueba.com", `ip-${i}`)).status).toBe("done");
    }
    expect(await ask("TRF-000001", "ana@prueba.com", "ip-x")).toEqual({ status: "limited" });
  });
});
