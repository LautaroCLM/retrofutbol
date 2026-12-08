"use client";

import Link from "next/link";
import { useRef } from "react";

import { IconButton } from "@/components/ui/icon-button";
import { INSTAGRAM, WHATSAPP } from "@/lib/social";

import { SocialButton } from "./social-button";
import { STORE_NAV } from "./nav-links";

export function MobileMenu() {
  const dialog = useRef<HTMLDialogElement>(null);
  const close = () => dialog.current?.close();
  return (
    <>
      <IconButton
        icon="menu"
        label="Menú"
        className="lg:hidden"
        onClick={() => dialog.current?.showModal()}
      />
      <dialog
        ref={dialog}
        className="lateral"
        aria-label="Menú"
        onClick={(event) => event.target === dialog.current && close()}
      >
        <div className="flex h-16 items-center justify-between border-b border-border-subtle bg-tag pr-2 pl-4">
          <p className="display text-display-xs">Menú</p>
          <IconButton icon="cerrar" label="Cerrar el menú" onClick={close} />
        </div>
        <nav aria-label="Principal" className="grid p-4">
          {STORE_NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={close}
              className="display border-b border-border-subtle py-3 text-display-sm no-underline"
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="grid gap-3 px-4 pb-6">
          <div className="flex items-center gap-3">
            <SocialButton red="instagram" />
            <span className="text-sm font-semibold">Seguinos {INSTAGRAM.handle}</span>
          </div>
          <div className="flex items-center gap-3">
            <SocialButton red="whatsapp" />
            <span className="text-sm font-semibold">Escribinos {WHATSAPP.display}</span>
          </div>
        </div>
      </dialog>
    </>
  );
}
