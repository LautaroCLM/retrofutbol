import { describe, expect, it } from "vitest";

import { parseRole } from "./roles";

describe("parseRole", () => {
  it("reconoce los dos roles del panel", () => {
    expect(parseRole("owner")).toBe("owner");
    expect(parseRole("staff")).toBe("staff");
  });

  it.each([undefined, null, "", "admin", "OWNER", 1, true, {}, ["owner"]])(
    "no da acceso con %j",
    (claim) => {
      expect(parseRole(claim)).toBeNull();
    },
  );
});
