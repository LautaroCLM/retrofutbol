import { describe, expect, it } from "vitest";

import { parseEnv, publicEnvSchema, serverEnvSchema } from "./schema";

const valid = {
  NEXT_PUBLIC_SITE_URL: "http://localhost:3000",
  FIREBASE_PROJECT_ID: "demo-todo-retro-futbol",
  FIREBASE_WEB_API_KEY: "clave-web-de-prueba",
};

describe("parseEnv", () => {
  it("acepta un entorno completo", () => {
    expect(parseEnv(serverEnvSchema, valid)).toEqual(valid);
  });

  it("la cuenta de servicio es opcional (los emuladores no la necesitan)", () => {
    const withAccount = { ...valid, FIREBASE_SERVICE_ACCOUNT_JSON: "{}" };
    expect(parseEnv(serverEnvSchema, withAccount)).toEqual(withAccount);
  });

  it("el esquema público no expone variables de servidor", () => {
    const parsed = parseEnv(publicEnvSchema, {
      ...valid,
      FIREBASE_SERVICE_ACCOUNT_JSON: "{}",
    });
    expect(parsed).toEqual({ NEXT_PUBLIC_SITE_URL: "http://localhost:3000" });
  });

  it("nombra las variables faltantes sin mostrar valores", () => {
    const roto = {
      ...valid,
      FIREBASE_PROJECT_ID: undefined,
      NEXT_PUBLIC_SITE_URL: "no-es-una-url",
    };
    expect(() => parseEnv(serverEnvSchema, roto)).toThrowError(
      /NEXT_PUBLIC_SITE_URL, FIREBASE_PROJECT_ID/,
    );
    expect(() => parseEnv(serverEnvSchema, roto)).not.toThrowError(/no-es-una-url/);
  });

  it("rechaza protocolos que no son http o https", () => {
    expect(() =>
      parseEnv(publicEnvSchema, { ...valid, NEXT_PUBLIC_SITE_URL: "javascript:alert(1)" }),
    ).toThrowError(/NEXT_PUBLIC_SITE_URL/);
  });
});
