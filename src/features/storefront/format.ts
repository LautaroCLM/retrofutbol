/** 1980 → "80s", 2000 → "00s". */
export const decadeLabel = (decade: number) => `${String(decade).slice(2)}s`;
/** Título de página para una década: "Década del 80". */
export const decadeTitle = (decade: number) => `Década del ${String(decade).slice(2)}`;
