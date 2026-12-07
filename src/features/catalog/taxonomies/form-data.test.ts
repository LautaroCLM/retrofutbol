import { describe, expect, it } from "vitest";

import { TAXONOMIES } from "./config";
import { idFor, readRaw, seasonYears, withDerived } from "./form-data";

describe("seasonYears", () => {
  it("un año", () => expect(seasonYears("1986")).toEqual({ startYear: 1986, endYear: null }));
  it("dos años", () => expect(seasonYears("1993/94")).toEqual({ startYear: 1993, endYear: 1994 }));
  it("cruce de siglo", () =>
    expect(seasonYears("1999/00")).toEqual({ startYear: 1999, endYear: 2000 }));
  it("formato inválido da NaN para que Zod lo rechace", () =>
    expect(seasonYears("abc").startYear).toBeNaN());
});

describe("readRaw", () => {
  it("lee texto, número y checkbox; ignora campos no declarados", () => {
    const form = new FormData();
    form.set("name", " Boca ");
    form.set("sortOrder", "3");
    form.set("showInNav", "on");
    form.set("role", "owner");
    const raw = readRaw(TAXONOMIES.categorias, form);
    expect(raw).toMatchObject({ name: " Boca ", sortOrder: 3, showInNav: true, isActive: false });
    expect(raw).not.toHaveProperty("role");
  });
});

describe("withDerived / idFor", () => {
  it("el id sale del título y se guarda como slug", () => {
    const def = TAXONOMIES.equipos;
    const raw = { name: "Racing Club" };
    const id = idFor(def, raw);
    expect(id).toBe("racing-club");
    expect(withDerived(def, raw, id)).toMatchObject({ slug: "racing-club" });
  });
  it("una categoría conserva su parentId al editar", () => {
    const data = withDerived(TAXONOMIES.categorias, {}, "x", { parentId: "abc" });
    expect(data.parentId).toBe("abc");
  });
});
