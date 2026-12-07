import { describe, expect, it } from "vitest";

import { parseBody, parseInline } from "./body";

describe("parseBody", () => {
  it("separa títulos, listas y párrafos", () => {
    expect(parseBody("## Envíos\nLlegan en 3 días.\n\n- Uno\n- Dos\n\nFin\ndel texto")).toEqual([
      { type: "heading", text: "Envíos" },
      { type: "paragraph", text: "Llegan en 3 días." },
      { type: "list", items: ["Uno", "Dos"] },
      { type: "paragraph", text: "Fin del texto" },
    ]);
  });
  it("ignora bloques vacíos y saltos de Windows", () => {
    expect(parseBody("\r\n\r\nHola\r\n\r\n\r\n")).toEqual([{ type: "paragraph", text: "Hola" }]);
  });
});

describe("parseInline", () => {
  it("reconoce negrita y enlaces web", () => {
    expect(parseInline("Mirá **esto** en [la web](https://a.com/x).")).toEqual([
      { kind: "text", text: "Mirá " },
      { kind: "bold", text: "esto" },
      { kind: "text", text: " en " },
      { kind: "link", text: "la web", href: "https://a.com/x" },
      { kind: "text", text: "." },
    ]);
  });
  it("no convierte enlaces con otros protocolos (javascript:)", () => {
    expect(parseInline("[x](javascript:alert(1))")).toEqual([
      { kind: "text", text: "[x](javascript:alert(1))" },
    ]);
  });
});
