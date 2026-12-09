import { describe, expect, it } from "vitest";

import {
  authorNameFrom,
  canEdit,
  canReview,
  formatAverage,
  reviewInputSchema,
  summarize,
} from "./review";

describe("reseñas", () => {
  it("publica solo el nombre y la inicial del apellido", () => {
    expect(authorNameFrom("  juan carlos PÉREZ ")).toBe("Juan P.");
    expect(authorNameFrom("Ana")).toBe("Ana");
    expect(authorNameFrom("   ")).toBe("Cliente");
  });

  it("solo deja opinar sobre pedidos entregados", () => {
    expect(canReview("delivered")).toBe(true);
    expect(canReview("shipped")).toBe(false);
    expect(canReview("pending_payment")).toBe(false);
  });

  it("una reseña publicada ya no se puede cambiar", () => {
    expect(canEdit(null)).toBe(true);
    expect(canEdit({ status: "pending" })).toBe(true);
    expect(canEdit({ status: "hidden" })).toBe(true);
    expect(canEdit({ status: "published" })).toBe(false);
  });

  it("valida estrellas y limpia el comentario", () => {
    expect(
      reviewInputSchema.parse({ rating: "5", comment: " Genial\r\n\n\n\nLlegó rápido " }),
    ).toEqual({
      rating: 5,
      comment: "Genial\n\nLlegó rápido",
    });
    expect(reviewInputSchema.safeParse({ rating: "0", comment: "" }).success).toBe(false);
    expect(reviewInputSchema.safeParse({ rating: "", comment: "" }).success).toBe(false);
    expect(reviewInputSchema.safeParse({ rating: "4", comment: "x".repeat(801) }).success).toBe(
      false,
    );
  });

  it("resume el promedio con un decimal", () => {
    expect(summarize([])).toEqual({ count: 0, average: 0 });
    expect(summarize([{ rating: 5 }, { rating: 4 }, { rating: 4 }])).toEqual({
      count: 3,
      average: 4.3,
    });
    expect(formatAverage(4.3)).toBe("4,3");
    expect(formatAverage(5)).toBe("5,0");
  });
});
