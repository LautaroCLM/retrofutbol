import Link from "next/link";
import { notFound } from "next/navigation";

import { Button } from "@/components/ui/button";
import { requireStaff } from "@/features/auth/staff";
import { duplicateProductAction } from "@/features/catalog/products/actions";
import { ProductForm } from "@/features/catalog/products/components/product-form";
import { StockForm } from "@/features/catalog/products/components/stock-form";
import { ImageGrid } from "@/features/catalog/images/components/image-grid";
import { UploadForm } from "@/features/catalog/images/components/upload-form";
import { MAX_IMAGES_PER_PRODUCT } from "@/features/catalog/images/limits";
import { loadFormOptions } from "@/features/catalog/products/form-options";
import { productInitialValues } from "@/features/catalog/products/initial-values";
import { getProduct } from "@/features/catalog/products/repository";
import { CostForm } from "@/features/inventory/components/cost-form";
import { getProductCost } from "@/features/inventory/internal";

export const instant = false;

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ guardado?: string; aviso?: string; copia?: string }>;
};

export default async function EditarProductoPage({ params, searchParams }: Props) {
  await requireStaff();
  const [{ id }, query] = await Promise.all([params, searchParams]);
  const [product, options, cost] = await Promise.all([
    getProduct(id),
    loadFormOptions(),
    getProductCost(id),
  ]);
  if (!product) notFound();

  const labelOf = new Map(options.sizes.map((s) => [s.value, s.label]));
  const stockBySize = Object.fromEntries(product.variants.map((v) => [v.sizeId, v.stock]));
  const variants = product.variants
    .filter((v) => v.isActive)
    .map((v) => ({ id: v.id, label: labelOf.get(v.sizeId) ?? v.sizeId, stock: v.stock }));

  return (
    <>
      <Link href="/admin/productos" className="text-admin-small font-semibold">
        ← Productos
      </Link>
      <div className="mt-2 mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-admin-h1 font-bold">{product.name}</h1>
        <form action={duplicateProductAction}>
          <input type="hidden" name="id" value={product.id} />
          <Button type="submit" size="panel" variant="secundario">
            Duplicar
          </Button>
        </form>
      </div>
      {query.copia ? (
        <p
          role="status"
          className="mb-6 rounded-chapa bg-warning-soft px-3 py-2 font-semibold text-warning"
        >
          Esta es la copia, en borrador. Cambiale el nombre, cargá fotos y stock, y publicala.
        </p>
      ) : null}
      {query.guardado ? (
        <p
          role="status"
          className="mb-6 rounded-chapa bg-success-soft px-3 py-2 text-admin-body font-semibold text-success"
        >
          Guardado.
        </p>
      ) : null}
      {query.aviso === "stock" ? (
        <p
          role="alert"
          className="mb-6 rounded-chapa bg-warning-soft px-3 py-2 text-admin-body font-semibold text-warning"
        >
          El producto se guardó, pero no pudimos cargar todo el stock inicial. Revisalo abajo.
        </p>
      ) : null}
      <section className="mb-10 grid gap-4">
        <h2 className="text-admin-h2 font-bold">Fotos</h2>
        <ImageGrid productId={product.id} images={product.images} />
        <UploadForm
          productId={product.id}
          remaining={MAX_IMAGES_PER_PRODUCT - product.images.length}
        />
      </section>
      <ProductForm
        key={product.id}
        editingId={product.id}
        initial={productInitialValues(product)}
        stockBySize={stockBySize}
        {...options}
      />
      <section className="mt-10 grid gap-4 border-t border-border pt-6">
        <h2 className="text-admin-h2 font-bold">Costo de compra</h2>
        <CostForm productId={product.id} cost={cost} price={product.price} />
      </section>
      <section className="mt-10 grid gap-4 border-t border-border pt-6">
        <h2 className="text-admin-h2 font-bold">Ajustar stock</h2>
        <StockForm productId={product.id} variants={variants} />
      </section>
    </>
  );
}
