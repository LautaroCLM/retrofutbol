import Link from "next/link";

import { requireStaff } from "@/features/auth/staff";
import { ProductForm } from "@/features/catalog/products/components/product-form";
import { loadFormOptions } from "@/features/catalog/products/form-options";
import { productInitialValues } from "@/features/catalog/products/initial-values";

export const instant = false;

export const metadata = { title: "Nuevo producto" };

export default async function NuevoProductoPage() {
  await requireStaff();
  const options = await loadFormOptions();
  return (
    <>
      <Link href="/admin/productos" className="text-admin-small font-semibold">
        ← Productos
      </Link>
      <h1 className="mt-2 mb-6 text-admin-h1 font-bold">Nuevo producto</h1>
      <ProductForm initial={productInitialValues(null)} stockBySize={{}} {...options} />
    </>
  );
}
