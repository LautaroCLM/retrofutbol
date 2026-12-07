export type StockProduct = {
  id: string;
  name: string;
  lowStockThreshold: number | null;
  variants: {
    id: string;
    sizeId: string;
    optionLabel: string | null;
    isActive: boolean;
    stock: number;
  }[];
};

export type LowStockItem = {
  productId: string;
  productName: string;
  variantLabel: string;
  stock: number;
  soldOut: boolean;
};

/** Talles activos con stock en el umbral o por debajo (el del producto, o el global). Primero los agotados. */
export function findLowStock(
  products: StockProduct[],
  sizeLabels: Map<string, string>,
  globalThreshold: number,
): LowStockItem[] {
  const items: LowStockItem[] = [];
  for (const p of products) {
    const threshold = p.lowStockThreshold ?? globalThreshold;
    for (const v of p.variants) {
      if (!v.isActive || v.stock > threshold) continue;
      items.push({
        productId: p.id,
        productName: p.name,
        variantLabel: [sizeLabels.get(v.sizeId) ?? v.sizeId, v.optionLabel]
          .filter(Boolean)
          .join(" · "),
        stock: v.stock,
        soldOut: v.stock === 0,
      });
    }
  }
  return items.sort(
    (a, b) => a.stock - b.stock || a.productName.localeCompare(b.productName, "es"),
  );
}
