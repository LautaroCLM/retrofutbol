"use client";

import { useSyncExternalStore } from "react";

import { parseFavorites, toggleFavorite } from "./favorites";

const KEY = "trf-favoritos-v1";
const EMPTY: string[] = [];

let snapshotRaw: string | null | undefined;
let snapshot: string[] = EMPTY;
const listeners = new Set<() => void>();

function read(): string[] {
  const raw = window.localStorage.getItem(KEY);
  if (raw !== snapshotRaw) {
    snapshotRaw = raw;
    snapshot = parseFavorites(raw);
  }
  return snapshot;
}

function write(ids: string[]) {
  window.localStorage.setItem(KEY, JSON.stringify(ids));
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

/** Favoritos del navegador. En el servidor (y antes de hidratar) no hay ninguno. */
export function useFavorites() {
  const ids = useSyncExternalStore(subscribe, read, () => EMPTY);
  return {
    ids,
    count: ids.length,
    has: (id: string) => ids.includes(id),
    toggle: (id: string) => write(toggleFavorite(read(), id)),
  };
}
