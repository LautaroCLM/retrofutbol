import {
  assertFails,
  assertSucceeds,
  type RulesTestEnvironment,
} from "@firebase/rules-unit-testing";
import { deleteObject, getBytes, ref, uploadBytes } from "firebase/storage";
import { afterAll, beforeAll, beforeEach, describe, it } from "vitest";

import { createTestEnv, FAKE_ADMIN, OWNER, STAFF, STRANGER } from "./env";

let env: RulesTestEnvironment;

beforeAll(async () => {
  env = await createTestEnv();
});
afterAll(() => env.cleanup());

const IMAGE = new Uint8Array([1, 2, 3, 4]);
const webp = { contentType: "image/webp" };

beforeEach(async () => {
  await env.clearStorage();
  await env.withSecurityRulesDisabled(async (ctx) => {
    await uploadBytes(ref(ctx.storage(), "products/p1/foto.webp"), IMAGE, webp);
  });
});

describe("público (sin sesión)", () => {
  const storage = () => env.unauthenticatedContext().storage();

  it("lee las fotos de producto", async () => {
    await assertSucceeds(getBytes(ref(storage(), "products/p1/foto.webp")));
  });

  it("no sube, reemplaza ni borra", async () => {
    await assertFails(uploadBytes(ref(storage(), "products/p1/otra.webp"), IMAGE, webp));
    await assertFails(uploadBytes(ref(storage(), "products/p1/foto.webp"), IMAGE, webp));
    await assertFails(deleteObject(ref(storage(), "products/p1/foto.webp")));
  });
});

describe("cuenta de Auth sin rol de staff", () => {
  it.each([
    ["sin claim", STRANGER],
    ["con un rol inventado", FAKE_ADMIN],
  ])("%s: no sube ni borra", async (_label, user) => {
    const storage = env.authenticatedContext(user.uid, user.claims).storage();
    await assertFails(uploadBytes(ref(storage, "products/p1/otra.webp"), IMAGE, webp));
    await assertFails(deleteObject(ref(storage, "products/p1/foto.webp")));
  });
});

describe.each([
  ["staff", STAFF],
  ["propietario", OWNER],
])("%s", (_label, user) => {
  const storage = () => env.authenticatedContext(user.uid, user.claims).storage();

  it("sube, reemplaza y borra fotos de producto", async () => {
    await assertSucceeds(uploadBytes(ref(storage(), "products/p1/nueva.webp"), IMAGE, webp));
    await assertSucceeds(uploadBytes(ref(storage(), "products/p1/foto.webp"), IMAGE, webp));
    await assertSucceeds(deleteObject(ref(storage(), "products/p1/foto.webp")));
  });

  it("no sube archivos que no son imagen", async () => {
    await assertFails(
      uploadBytes(ref(storage(), "products/p1/nota.txt"), IMAGE, { contentType: "text/plain" }),
    );
    await assertFails(
      uploadBytes(ref(storage(), "products/p1/script.svg"), IMAGE, {
        contentType: "image/svg+xml",
      }),
    );
  });

  it("no sube imágenes de más de 5 MiB", async () => {
    const big = new Uint8Array(5 * 1024 * 1024 + 1);
    await assertFails(uploadBytes(ref(storage(), "products/p1/grande.webp"), big, webp));
  });

  it("no escribe fuera de products/", async () => {
    await assertFails(uploadBytes(ref(storage(), "otros/foto.webp"), IMAGE, webp));
  });
});
