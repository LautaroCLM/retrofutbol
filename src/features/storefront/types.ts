/** Lo que la tienda pública sabe de un producto: datos planos y serializables, sin nada interno. */
export type StoreImage = {
  url: string;
  alt: string;
  width: number | null;
  height: number | null;
  blurDataUrl: string | null;
};

export type StoreSize = {
  variantId: string;
  sizeId: string;
  label: string;
  stock: number;
  sortOrder: number;
  priceOverride: number | null;
};

export type StoreProduct = {
  id: string;
  name: string;
  description: string | null;
  features: string[];
  categoryId: string;
  categorySlug: string | null;
  teamId: string | null;
  teamName: string | null;
  seasonLabel: string | null;
  decade: number | null;
  brandName: string | null;
  kitType: string;
  sizeChartId: string | null;
  price: number;
  compareAtPrice: number | null;
  minPrice: number;
  isNew: boolean;
  isFeatured: boolean;
  totalStock: number;
  publishedAtMs: number;
  /** Unidades vendidas, solo para ordenar: no se muestra. */
  soldUnits: number;
  sizes: StoreSize[];
  images: StoreImage[];
  seoTitle: string | null;
  seoDescription: string | null;
};

export type StoreCategory = { id: string; name: string; slug: string; sortOrder: number };
