"use client";

import { useSyncExternalStore } from "react";

import { addItem, parseCart, removeItem, setQuantity, totalQuantity, type CartItem } from "./cart";

const KEY = "trf-bolsa-v1";
const EMPTY: CartItem[] = [];

let snapshotRaw: string | null | undefined;
let snapshot: CartItem[] = EMPTY;
const listeners = new Set<() => void>();

function read(): CartItem[] {
  const raw = window.localStorage.getItem(KEY);
  if (raw !== snapshotRaw) {
    snapshotRaw = raw;
    snapshot = parseCart(raw);
  }
  return snapshot;
}

function write(items: CartItem[]) {
  window.localStorage.setItem(KEY, JSON.stringify(items));
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (event: StorageEvent) => event.key === KEY && listener();
  window.addEventListener("storage", onStorage); // otra pestaña
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

/** La bolsa del navegador. En el servidor (y antes de hidratar) está vacía. */
export function useCart() {
  const items = useSyncExternalStore(subscribe, read, () => EMPTY);
  return {
    items,
    count: totalQuantity(items),
    add: (item: CartItem) => write(addItem(read(), item)),
    setQuantity: (variantId: string, quantity: number) =>
      write(setQuantity(read(), variantId, quantity)),
    remove: (variantId: string) => write(removeItem(read(), variantId)),
    clear: () => write([]),
  };
}
