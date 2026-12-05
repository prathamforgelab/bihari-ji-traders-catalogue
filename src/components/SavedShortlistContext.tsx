"use client";

import React, {
  createContext,
  useContext,
  useCallback,
  useSyncExternalStore,
} from "react";

export interface SavedShortlistItem {
  id: string;
  slug: string;
  displayName: string;
  modelCode: string;
  brand: string;
  imageUrl: string | null;
}

interface ShortlistContextValue {
  items: SavedShortlistItem[];
  isSaved: (id: string) => boolean;
  toggleSaved: (item: SavedShortlistItem) => void;
  clearSaved: () => void;
}

const STORAGE_KEY = "bjt_saved_shortlist_v1";
const EMPTY_ITEMS: SavedShortlistItem[] = [];
const listeners = new Set<() => void>();
let cachedRaw: string | null = null;
let cachedParsed: SavedShortlistItem[] = EMPTY_ITEMS;

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) listener();
  };
  if (typeof window !== "undefined") {
    window.addEventListener("storage", onStorage);
  }
  return () => {
    listeners.delete(listener);
    if (typeof window !== "undefined") {
      window.removeEventListener("storage", onStorage);
    }
  };
}

function getSnapshot(): SavedShortlistItem[] {
  if (typeof window === "undefined") return EMPTY_ITEMS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === cachedRaw) return cachedParsed;
    cachedRaw = raw;
    if (!raw) {
      cachedParsed = EMPTY_ITEMS;
      return cachedParsed;
    }
    const parsed = JSON.parse(raw);
    cachedParsed = Array.isArray(parsed) ? parsed : EMPTY_ITEMS;
    return cachedParsed;
  } catch {
    return EMPTY_ITEMS;
  }
}

function getServerSnapshot(): SavedShortlistItem[] {
  return EMPTY_ITEMS;
}

function writeStore(next: SavedShortlistItem[]) {
  const serialized = JSON.stringify(next);
  cachedRaw = serialized;
  cachedParsed = next;
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(STORAGE_KEY, serialized);
    } catch {
      // Ignore storage write errors
    }
  }
  for (const listener of listeners) {
    listener();
  }
}

const ShortlistContext = createContext<ShortlistContextValue>({
  items: EMPTY_ITEMS,
  isSaved: () => false,
  toggleSaved: () => {},
  clearSaved: () => {},
});

export function SavedShortlistProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const items = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const isSaved = useCallback(
    (id: string) => items.some((i) => i.id === id),
    [items]
  );

  const toggleSaved = useCallback(
    (item: SavedShortlistItem) => {
      const current = getSnapshot();
      const exists = current.some((i) => i.id === item.id);
      if (exists) {
        writeStore(current.filter((i) => i.id !== item.id));
      } else {
        writeStore([item, ...current].slice(0, 100));
      }
    },
    []
  );

  const clearSaved = useCallback(() => {
    writeStore([]);
  }, []);

  return (
    <ShortlistContext.Provider
      value={{ items, isSaved, toggleSaved, clearSaved }}
    >
      {children}
    </ShortlistContext.Provider>
  );
}

export function useSavedShortlist() {
  return useContext(ShortlistContext);
}
