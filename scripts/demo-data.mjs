// Datos FICTICIOS para ver la tienda en local. Ningún equipo, precio ni cuenta es real.
// Todo lleva el prefijo «ejemplo-» para poder borrarlo sin tocar lo que cargues vos.

export const SIZES = [
  { id: "s", label: "S", sortOrder: 1 },
  { id: "m", label: "M", sortOrder: 2 },
  { id: "l", label: "L", sortOrder: 3 },
  { id: "xl", label: "XL", sortOrder: 4 },
];

export const CATEGORIES = [
  { id: "ejemplo-clubes", name: "Clubes de ejemplo", sortOrder: 1 },
  { id: "ejemplo-selecciones", name: "Selecciones de ejemplo", sortOrder: 2 },
];

export const TEAMS = [
  { id: "ejemplo-azul", name: "Club Ejemplo Azul", kind: "club" },
  { id: "ejemplo-rojo", name: "Club Ejemplo Rojo", kind: "club" },
  { id: "ejemplo-seleccion", name: "Selección Ejemplo", kind: "national_team" },
];

export const CHART = {
  id: "ejemplo-molde",
  name: "Molde de ejemplo",
  notes: "Medidas inventadas, solo para ver cómo se muestra.",
  rows: [
    { sizeId: "s", chestCm: 50, lengthCm: 68 },
    { sizeId: "m", chestCm: 53, lengthCm: 71 },
    { sizeId: "l", chestCm: 56, lengthCm: 74 },
    { sizeId: "xl", chestCm: 59, lengthCm: 76 },
  ],
};

const p = (id, name, team, year, price, color, stripe, stock, extra = {}) => ({
  id: `ejemplo-${id}`,
  name,
  team,
  year,
  price,
  color,
  stripe,
  stock,
  kitType: "home",
  ...extra,
});

/** `stock` va en el orden de SIZES (S, M, L, XL). */
export const PRODUCTS = [
  p(
    "azul-1981",
    "Club Ejemplo Azul 1981 Titular",
    "ejemplo-azul",
    1981,
    85000,
    "#1f4e8c",
    "#f2c230",
    [2, 5, 4, 1],
    { isFeatured: true },
  ),
  p(
    "azul-1994",
    "Club Ejemplo Azul 1994 Suplente",
    "ejemplo-azul",
    1994,
    79000,
    "#e9e4d6",
    "#1f4e8c",
    [0, 3, 3, 2],
    { kitType: "away", compareAtPrice: 95000 },
  ),
  p(
    "rojo-1986",
    "Club Ejemplo Rojo 1986 Titular",
    "ejemplo-rojo",
    1986,
    88000,
    "#b3261e",
    "#ffffff",
    [3, 6, 2, 0],
    { isFeatured: true, isNew: true },
  ),
  p(
    "rojo-1999",
    "Club Ejemplo Rojo 1999 Arquero",
    "ejemplo-rojo",
    1999,
    92000,
    "#1d6b45",
    "#111111",
    [1, 1, 1, 1],
    { kitType: "goalkeeper" },
  ),
  p(
    "seleccion-1978",
    "Selección Ejemplo 1978 Titular",
    "ejemplo-seleccion",
    1978,
    99000,
    "#7ab8e0",
    "#ffffff",
    [4, 4, 4, 4],
    { isNew: true, isFeatured: true },
  ),
  p(
    "seleccion-1990",
    "Selección Ejemplo 1990 Suplente",
    "ejemplo-seleccion",
    1990,
    96000,
    "#24254f",
    "#d9d9e8",
    [0, 0, 0, 0],
    { kitType: "away" },
  ),
];

export const SHIPPING = [
  {
    id: "ejemplo-retiro",
    name: "Retiro (ejemplo)",
    kind: "pickup",
    price: 0,
    etaText: "A coordinar",
    sortOrder: 1,
  },
  {
    id: "ejemplo-envio",
    name: "Envío a domicilio (ejemplo)",
    kind: "shipping",
    price: 6000,
    etaText: "3 a 6 días hábiles",
    sortOrder: 2,
  },
];

/** Datos bancarios imposibles de confundir con reales. */
export const BANK = {
  holder: "EJEMPLO - NO TRANSFERIR",
  bank: null,
  alias: "EJEMPLO.NO.TRANSFERIR",
  cbu: "0000000000000000000000",
  cuit: null,
};
