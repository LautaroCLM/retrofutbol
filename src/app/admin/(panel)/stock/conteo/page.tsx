import Link from "next/link";

import { requireStaff } from "@/features/auth/staff";
import { CountSheetLoader } from "@/features/inventory/components/count-sheet-loader";
import { listStock } from "@/features/inventory/queries";

export const instant = false;

export const metadata = { title: "Conteo de stock" };

export default async function ConteoPage() {
  await requireStaff();
  const rows = await listStock();
  return (
    <>
      <Link href="/admin/stock" className="mb-4 inline-block font-semibold">
        ← Stock
      </Link>
      <h1 className="text-admin-h1 font-bold">Conteo de stock</h1>
      <p className="mt-2 max-w-2xl">
        Recorré el depósito y anotá cuántas hay de cada talle; entre paréntesis está lo que dice el
        sistema. Lo que dejes vacío no se toca, así podés contar un estante solo. Lo anotado queda
        guardado en este dispositivo hasta que lo confirmes.
      </p>
      <CountSheetLoader rows={rows} />
    </>
  );
}
