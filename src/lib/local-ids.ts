"use client";

import { useSyncExternalStore } from "react";

import { parseIds } from "./ids";

/**
 * Lista de ids de producto guardada en el navegador (favoritos, vistos). Sin cuenta y sin datos
 * personales. En el servidor (y antes de hidratar) está vacía.
 */
export function createLocalIdStore(key: string, max: number) {
  const EMPTY: string[] = [];
  let snapshotRaw: string | null | undefined;
  let snapshot: string[] = EMPTY;
  const listeners = new Set<() => void>();

  function read(): string[] {
    const raw = window.localStorage.getItem(key);
    if (raw !== snapshotRaw) {
      snapshotRaw = raw;
      snapshot = parseIds(raw, max);
    }
    return snapshot;
  }

  function subscribe(listener: () => void) {
    listeners.add(listener);
    const onStorage = (event: StorageEvent) => event.key === key && listener();
    window.addEventListener("storage", onStorage); // otra pestaña
    return () => {
      listeners.delete(listener);
      window.removeEventListener("storage", onStorage);
    };
  }

  /** Cambia la lista a partir de la actual. */
  function update(change: (ids: string[]) => string[]) {
    const next = change(read());
    if (next === read()) return;
    window.localStorage.setItem(key, JSON.stringify(next));
    listeners.forEach((listener) => listener());
  }

  function useIds() {
    return useSyncExternalStore(subscribe, read, () => EMPTY);
  }

  return { useIds, update };
}
