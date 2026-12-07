export type CartLineView = {
  productId: string;
  variantId: string;
  name: string;
  sizeLabel: string;
  unitPrice: number;
  compareAt: number | null;
  stock: number;
  /** Cantidad que se va a comprar, ya ajustada al stock. */
  quantity: number;
  requested: number;
  imageUrl: string | null;
  imageAlt: string;
  state: "ok" | "reduced" | "sold_out" | "unavailable";
};

export type CartView = { lines: CartLineView[]; subtotal: number };
