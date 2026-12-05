import { describe, expect, it } from "vitest";

import { parseEnv, publicEnvSchema, serverEnvSchema } from "./schema";

const valid = {
  NEXT_PUBLIC_SITE_URL: "http://localhost:3000",
  NEXT_PUBLIC_SUPABASE_URL: "http://127.0.0.1:56321",
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "sb_publishable_clave_de_prueba_local",
  SUPABASE_SECRET_KEY: "sb_secret_clave_de_prueba_local_123",
};

describe("parseEnv", () => {
  it("acepta un entorno completo", () => {
    expect(parseEnv(serverEnvSchema, valid)).toEqual(valid);
  });

  it("el esquema público no expone el secreto", () => {
    const parsed = parseEnv(publicEnvSchema, valid);
    expect(parsed).not.toHaveProperty("SUPABASE_SECRET_KEY");
  });

  it("nombra las variables faltantes sin mostrar valores", () => {
    const roto = {
      ...valid,
      SUPABASE_SECRET_KEY: undefined,
      NEXT_PUBLIC_SITE_URL: "no-es-una-url",
    };
    expect(() => parseEnv(serverEnvSchema, roto)).toThrowError(
      /NEXT_PUBLIC_SITE_URL, SUPABASE_SECRET_KEY/,
    );
    expect(() => parseEnv(serverEnvSchema, roto)).not.toThrowError(/no-es-una-url/);
  });

  it("rechaza protocolos que no son http o https", () => {
    expect(() =>
      parseEnv(publicEnvSchema, { ...valid, NEXT_PUBLIC_SUPABASE_URL: "javascript:alert(1)" }),
    ).toThrowError(/NEXT_PUBLIC_SUPABASE_URL/);
  });
});
