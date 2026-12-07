import type { StoreProduct } from "./types";

/** Mismo equipo primero, después misma época; sin repetir y sin el propio producto. */
export function relatedProducts(all: StoreProduct[], product: StoreProduct, limit = 4) {
  const others = all.filter((p) => p.id !== product.id);
  const sameTeam = others.filter((p) => product.teamId && p.teamId === product.teamId);
  const sameDecade = others.filter(
    (p) => product.decade !== null && p.decade === product.decade && !sameTeam.includes(p),
  );
  return [...sameTeam, ...sameDecade].slice(0, limit);
}
