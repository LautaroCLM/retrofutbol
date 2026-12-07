import {
  assertFails,
  assertSucceeds,
  type RulesTestEnvironment,
} from "@firebase/rules-unit-testing";
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  query,
  setDoc,
  updateDoc,
  where,
} from "firebase/firestore";
import { afterAll, beforeAll, beforeEach, describe, it } from "vitest";

import { createTestEnv, FAKE_ADMIN, OWNER, STAFF, STRANGER } from "./env";

let env: RulesTestEnvironment;

beforeAll(async () => {
  env = await createTestEnv();
});
afterAll(() => env.cleanup());

beforeEach(async () => {
  await env.clearFirestore();
  await env.withSecurityRulesDisabled(async (ctx) => {
    const db = ctx.firestore();
    await setDoc(doc(db, "products/publicado"), { name: "Publicado", status: "published" });
    await setDoc(doc(db, "products/borrador"), { name: "Borrador", status: "draft" });
    await setDoc(doc(db, "products/archivado"), { name: "Archivado", status: "archived" });
    await setDoc(doc(db, "categories/activa"), { name: "Activa", isActive: true });
    await setDoc(doc(db, "categories/inactiva"), { name: "Inactiva", isActive: false });
    await setDoc(doc(db, "teams/activo"), { name: "Activo", isActive: true });
    await setDoc(doc(db, "teams/inactivo"), { name: "Inactivo", isActive: false });
    await setDoc(doc(db, "brands/activa"), { name: "Activa", isActive: true });
    await setDoc(doc(db, "brands/inactiva"), { name: "Inactiva", isActive: false });
    await setDoc(doc(db, "seasons/1986"), { label: "1986" });
    await setDoc(doc(db, "sizes/m"), { label: "M" });
    await setDoc(doc(db, "sizeCharts/adulto"), { name: "Adulto" });
    await setDoc(doc(db, "orders/pedido-1"), { number: "TRF-000001", contactEmail: "a@b.com" });
    await setDoc(doc(db, "customers/cliente-1"), { email: "a@b.com" });
    await setDoc(doc(db, "settings/bank"), { cbu: "0000000000000000000000" });
    await setDoc(doc(db, "inventoryMovements/m1"), { quantity: 1 });
  });
});

describe("público (sin sesión)", () => {
  const db = () => env.unauthenticatedContext().firestore();

  it("lee productos publicados", async () => {
    await assertSucceeds(getDoc(doc(db(), "products/publicado")));
  });

  it("no lee borradores ni archivados", async () => {
    await assertFails(getDoc(doc(db(), "products/borrador")));
    await assertFails(getDoc(doc(db(), "products/archivado")));
  });

  it("lista solo si la consulta se limita a lo publicado", async () => {
    await assertSucceeds(
      getDocs(query(collection(db(), "products"), where("status", "==", "published"))),
    );
    await assertFails(getDocs(collection(db(), "products")));
  });

  it("lee taxonomías activas y las que no tienen estado", async () => {
    for (const path of [
      "categories/activa",
      "teams/activo",
      "brands/activa",
      "seasons/1986",
      "sizes/m",
      "sizeCharts/adulto",
    ]) {
      await assertSucceeds(getDoc(doc(db(), path)));
    }
  });

  it("no lee taxonomías inactivas", async () => {
    for (const path of ["categories/inactiva", "teams/inactivo", "brands/inactiva"]) {
      await assertFails(getDoc(doc(db(), path)));
    }
  });

  it("no lee pedidos, clientes, configuración bancaria ni inventario", async () => {
    for (const path of [
      "orders/pedido-1",
      "customers/cliente-1",
      "settings/bank",
      "inventoryMovements/m1",
    ]) {
      await assertFails(getDoc(doc(db(), path)));
    }
    await assertFails(getDocs(collection(db(), "orders")));
  });

  it("no escribe nada: ni productos, ni precios, ni stock, ni pedidos", async () => {
    await assertFails(setDoc(doc(db(), "products/nuevo"), { status: "published", price: 1 }));
    await assertFails(updateDoc(doc(db(), "products/publicado"), { price: 1 }));
    await assertFails(deleteDoc(doc(db(), "products/publicado")));
    await assertFails(setDoc(doc(db(), "categories/x"), { isActive: true }));
    await assertFails(setDoc(doc(db(), "orders/falso"), { total: 0 }));
    await assertFails(updateDoc(doc(db(), "orders/pedido-1"), { status: "paid" }));
  });
});

describe("cuenta de Auth sin rol de staff", () => {
  it.each([
    ["sin claim", STRANGER],
    ["con un rol inventado", FAKE_ADMIN],
  ])("%s: no ve borradores ni escribe", async (_label, user) => {
    const db = env.authenticatedContext(user.uid, user.claims).firestore();
    await assertSucceeds(getDoc(doc(db, "products/publicado")));
    await assertFails(getDoc(doc(db, "products/borrador")));
    await assertFails(getDoc(doc(db, "orders/pedido-1")));
    await assertFails(setDoc(doc(db, "products/nuevo"), { status: "published" }));
    await assertFails(updateDoc(doc(db, "products/publicado"), { price: 1 }));
  });
});

describe.each([
  ["staff", STAFF],
  ["propietario", OWNER],
])("%s", (_label, user) => {
  const db = () => env.authenticatedContext(user.uid, user.claims).firestore();

  it("ve también borradores y taxonomías inactivas", async () => {
    await assertSucceeds(getDoc(doc(db(), "products/borrador")));
    await assertSucceeds(getDoc(doc(db(), "categories/inactiva")));
  });

  it("no escribe desde el navegador: todo pasa por el servidor", async () => {
    await assertFails(setDoc(doc(db(), "products/nuevo"), { status: "published" }));
    await assertFails(updateDoc(doc(db(), "products/publicado"), { price: 1 }));
    await assertFails(setDoc(doc(db(), "orders/falso"), { total: 0 }));
  });

  it("no lee pedidos ni configuración bancaria desde el navegador", async () => {
    await assertFails(getDoc(doc(db(), "orders/pedido-1")));
    await assertFails(getDoc(doc(db(), "settings/bank")));
  });
});
