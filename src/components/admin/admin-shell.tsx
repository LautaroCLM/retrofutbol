import Link from "next/link";
import type { ReactNode } from "react";

import { Icon } from "@/components/ui/icon";
import { IconButton } from "@/components/ui/icon-button";
import { Monogram, Plate } from "@/components/ui/plate";
import { signOut } from "@/features/auth/actions";
import type { StaffMember } from "@/features/auth/types";

import { AdminBottomNav, AdminSidebarNav } from "./admin-nav";

/** Estructura del panel: barra lateral de tinta en escritorio, barra superior e inferior en celular. */
export function AdminShell({ staff, children }: { staff: StaffMember; children: ReactNode }) {
  return (
    <div className="grid min-h-dvh grid-cols-[minmax(0,1fr)] grid-rows-[auto_1fr_auto] bg-admin-bg text-admin-body lg:grid-cols-[232px_minmax(0,1fr)] lg:grid-rows-1 print:block print:bg-white">
      <aside className="sobre-tinta sticky top-0 hidden h-dvh print:hidden flex-col bg-band px-3 py-4 text-on-band lg:flex">
        <Plate href="/admin" label="Panel TRF" className="mb-6 self-start" />
        <AdminSidebarNav />
        <div className="mt-auto grid gap-0.5 border-t border-ink-700 pt-4">
          <Link
            href="/"
            className="flex h-10 items-center gap-3 rounded-chapa px-3 font-semibold text-ink-100 no-underline hover:bg-cream-50/[.08]"
          >
            <Icon name="ojo" />
            Ver la tienda
          </Link>
          <form action={signOut}>
            <button
              type="submit"
              className="flex h-10 w-full items-center gap-3 rounded-chapa px-3 text-left font-semibold text-ink-100 hover:bg-cream-50/[.08]"
            >
              <Icon name="salir" />
              Salir
            </button>
          </form>
          <p className="truncate px-3 pt-2 text-admin-small text-ink-200">{staff.displayName}</p>
        </div>
      </aside>
      <header className="sobre-tinta sticky top-0 z-[var(--z-sticky)] flex h-14 print:hidden items-center gap-3 bg-band px-3 text-on-band lg:hidden">
        <Monogram className="size-8" />
        <span className="display text-lg">Panel TRF</span>
        <form action={signOut} className="ml-auto">
          <IconButton type="submit" icon="salir" label={`Salir (${staff.displayName})`} />
        </form>
      </header>
      <main className="min-w-0 px-4 pt-4 pb-16 lg:px-10 lg:pt-8">
        <div className="mx-auto max-w-[1160px]">{children}</div>
      </main>
      <AdminBottomNav />
    </div>
  );
}
