"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { getPublicModelReference } from "@/lib/format";

export interface BasketItemInput {
  id: string;
  slug: string;
  displayName: string;
  modelCode: string;
  brand: string;
  imageUrl: string | null;
  mrpPaise?: number | null;
  mrpStatus?: string;
}

export interface BasketItem extends BasketItemInput {
  quantity: number;
  unavailable?: boolean;
}

interface BasketContextValue {
  items: BasketItem[];
  hydrated: boolean;
  isReconciling: boolean;
  reconcileError: boolean;
  totalQuantity: number;
  productCount: number;
  unavailableCount: number;
  isInBasket: (id: string) => boolean;
  getQuantity: (id: string) => number;
  addToBasket: (item: BasketItemInput, quantity?: number) => void;
  updateQuantity: (id: string, quantity: number) => void;
  removeFromBasket: (id: string) => void;
  removeUnavailableItems: () => void;
  clearBasket: () => void;
  reconcileBasket: () => Promise<void>;
}

export const BASKET_STORAGE_KEY = "bjt_catalogue_basket_v1";
const MAX_BASKET_ITEMS = 100;
const MAX_ITEM_QUANTITY = 99;
const EMPTY_ITEMS: BasketItem[] = [];
const listeners = new Set<() => void>();
let cachedRaw: string | null = null;
let cachedParsed: BasketItem[] = EMPTY_ITEMS;

export function clampBasketQuantity(quantity: number): number {
  if (!Number.isFinite(quantity)) return 1;
  return Math.min(Math.max(Math.round(quantity), 1), MAX_ITEM_QUANTITY);
}

export function sanitizeStoredBasket(rawValue: unknown): BasketItem[] {
  if (!Array.isArray(rawValue)) return EMPTY_ITEMS;
  const cleaned: BasketItem[] = [];
  const seen = new Set<string>();

  for (const entry of rawValue) {
    if (!entry || typeof entry !== "object") continue;
    const item = entry as Record<string, unknown>;
    const id = typeof item.id === "string" ? item.id.trim() : "";
    const slug = typeof item.slug === "string" ? item.slug.trim() : "";
    const displayName =
      typeof item.displayName === "string" ? item.displayName.trim() : "";
    const brand = typeof item.brand === "string" ? item.brand.trim() : "";
    if (!id || !slug || !displayName || !brand || seen.has(id)) continue;
    seen.add(id);

    const rawModelCode =
      typeof item.modelCode === "string" ? item.modelCode.trim() : "";
    const modelCode = getPublicModelReference(brand, rawModelCode) ?? "";
    const imageUrl =
      typeof item.imageUrl === "string" && item.imageUrl.trim()
        ? item.imageUrl.trim()
        : null;
    const quantity = clampBasketQuantity(
      typeof item.quantity === "number" ? item.quantity : Number(item.quantity || 1)
    );
    const mrpPaise =
      typeof item.mrpPaise === "number" && Number.isFinite(item.mrpPaise)
        ? item.mrpPaise
        : null;
    const mrpStatus =
      typeof item.mrpStatus === "string" ? item.mrpStatus : undefined;
    const unavailable = item.unavailable === true;

    cleaned.push({
      id,
      slug,
      displayName,
      modelCode,
      brand,
      imageUrl,
      quantity,
      mrpPaise,
      mrpStatus,
      ...(unavailable ? { unavailable: true } : {}),
    });

    if (cleaned.length >= MAX_BASKET_ITEMS) break;
  }

  return cleaned;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (event: StorageEvent) => {
    if (event.key === BASKET_STORAGE_KEY) listener();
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

function getSnapshot(): BasketItem[] {
  if (typeof window === "undefined") return EMPTY_ITEMS;
  try {
    const raw = window.localStorage.getItem(BASKET_STORAGE_KEY);
    if (raw === cachedRaw) return cachedParsed;
    cachedRaw = raw;
    if (!raw) {
      cachedParsed = EMPTY_ITEMS;
      return cachedParsed;
    }
    const parsed = JSON.parse(raw);
    cachedParsed = sanitizeStoredBasket(parsed);
    return cachedParsed;
  } catch {
    return EMPTY_ITEMS;
  }
}

function getServerSnapshot(): BasketItem[] {
  return EMPTY_ITEMS;
}

const subscribeHydration = () => () => {};
const getClientHydrated = () => true;
const getServerHydrated = () => false;

function writeStore(next: BasketItem[]) {
  const sanitized = sanitizeStoredBasket(next);
  const serialized = JSON.stringify(sanitized);
  cachedRaw = serialized;
  cachedParsed = sanitized;
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(BASKET_STORAGE_KEY, serialized);
    } catch {
      // Ignore storage write errors in restricted browsing contexts
    }
  }
  for (const listener of listeners) {
    listener();
  }
}

const BasketContext = createContext<BasketContextValue>({
  items: EMPTY_ITEMS,
  hydrated: false,
  isReconciling: false,
  reconcileError: false,
  totalQuantity: 0,
  productCount: 0,
  unavailableCount: 0,
  isInBasket: () => false,
  getQuantity: () => 0,
  addToBasket: () => {},
  updateQuantity: () => {},
  removeFromBasket: () => {},
  removeUnavailableItems: () => {},
  clearBasket: () => {},
  reconcileBasket: async () => {},
});

export function BasketProvider({ children }: { children: React.ReactNode }) {
  const items = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const hydrated = useSyncExternalStore(
    subscribeHydration,
    getClientHydrated,
    getServerHydrated
  );
  const [isReconciling, setIsReconciling] = useState(false);
  const [reconcileError, setReconcileError] = useState(false);
  const [announcement, setAnnouncement] = useState("");
  const lastReconciledSignatureRef = useRef<string>("");

  const reconcileBasket = useCallback(async () => {
    const current = getSnapshot();
    if (current.length === 0) {
      setReconcileError(false);
      return;
    }

    const ids = current.map((item) => item.id);
    setIsReconciling(true);
    setReconcileError(false);
    try {
      const response = await fetch(
        `/api/catalogue/basket?ids=${encodeURIComponent(ids.join(","))}`,
        { cache: "no-store" }
      );
      if (!response.ok) {
        setReconcileError(true);
        return;
      }

      const payload = (await response.json()) as {
        verified?: boolean;
        items?: Array<{
          id: string;
          slug: string;
          displayName: string;
          brand: string;
          modelCode: string;
          imageUrl: string | null;
          mrpPaise: number | null;
          mrpStatus: string;
        }>;
      };

      if (!payload.verified || !Array.isArray(payload.items)) {
        setReconcileError(true);
        return;
      }

      const liveById = new Map(payload.items.map((row) => [row.id, row]));
      const latest = getSnapshot();
      let changed = false;

      const reconciled = latest.map((entry) => {
        const live = liveById.get(entry.id);
        if (!live) {
          if (!entry.unavailable) changed = true;
          return { ...entry, unavailable: true };
        }
        const modelCode = getPublicModelReference(live.brand, live.modelCode) ?? "";
        if (
          entry.unavailable ||
          entry.slug !== live.slug ||
          entry.displayName !== live.displayName ||
          entry.brand !== live.brand ||
          entry.modelCode !== modelCode ||
          entry.imageUrl !== live.imageUrl ||
          (entry.mrpPaise ?? null) !== (live.mrpPaise ?? null) ||
          entry.mrpStatus !== live.mrpStatus
        ) {
          changed = true;
        }
        return {
          ...entry,
          slug: live.slug,
          displayName: live.displayName,
          brand: live.brand,
          modelCode,
          imageUrl: live.imageUrl,
          mrpPaise: live.mrpPaise,
          mrpStatus: live.mrpStatus,
          unavailable: false,
        };
      });

      if (changed) {
        writeStore(reconciled);
      }
    } catch {
      setReconcileError(true);
    } finally {
      setIsReconciling(false);
    }
  }, []);

  useEffect(() => {
    if (!hydrated || items.length === 0) return;
    const sig = items.map((item) => item.id).sort().join(",");
    if (sig === lastReconciledSignatureRef.current) return;
    lastReconciledSignatureRef.current = sig;
    void reconcileBasket();
  }, [hydrated, items, reconcileBasket]);

  const isInBasket = useCallback(
    (id: string) => items.some((item) => item.id === id),
    [items]
  );

  const getQuantity = useCallback(
    (id: string) => items.find((item) => item.id === id)?.quantity ?? 0,
    [items]
  );

  const addToBasket = useCallback(
    (input: BasketItemInput, quantity = 1) => {
      const current = getSnapshot();
      const safeAddQty = clampBasketQuantity(quantity);
      const existing = current.find((item) => item.id === input.id);
      const cleanModelCode =
        getPublicModelReference(input.brand, input.modelCode) ?? "";

      if (existing) {
        const nextQty = clampBasketQuantity(existing.quantity + safeAddQty);
        writeStore(
          current.map((item) =>
            item.id === input.id
              ? {
                  ...item,
                  ...input,
                  modelCode: cleanModelCode,
                  quantity: nextQty,
                  unavailable: false,
                }
              : item
          )
        );
        setAnnouncement(
          `Updated ${input.displayName} quantity in basket to ${nextQty}.`
        );
        return;
      }

      const nextEntry: BasketItem = {
        ...input,
        modelCode: cleanModelCode,
        quantity: safeAddQty,
      };
      writeStore([nextEntry, ...current].slice(0, MAX_BASKET_ITEMS));
      setAnnouncement(`Added ${input.displayName} to basket.`);
    },
    []
  );

  const updateQuantity = useCallback((id: string, quantity: number) => {
    const current = getSnapshot();
    const target = current.find((item) => item.id === id);
    if (!target || target.unavailable) return;

    if (!Number.isFinite(quantity) || quantity <= 0) {
      writeStore(current.filter((item) => item.id !== id));
      setAnnouncement(`Removed ${target.displayName} from basket.`);
      return;
    }

    const clamped = clampBasketQuantity(quantity);
    writeStore(
      current.map((item) =>
        item.id === id ? { ...item, quantity: clamped } : item
      )
    );
    setAnnouncement(
      `Updated ${target.displayName} quantity in basket to ${clamped}.`
    );
  }, []);

  const removeFromBasket = useCallback((id: string) => {
    const current = getSnapshot();
    const target = current.find((item) => item.id === id);
    writeStore(current.filter((item) => item.id !== id));
    if (target) {
      setAnnouncement(`Removed ${target.displayName} from basket.`);
    }
  }, []);

  const removeUnavailableItems = useCallback(() => {
    const current = getSnapshot();
    const remaining = current.filter((item) => !item.unavailable);
    writeStore(remaining);
    setAnnouncement("Removed unlisted items from basket.");
  }, []);

  const clearBasket = useCallback(() => {
    writeStore([]);
    setAnnouncement("Cleared product basket.");
  }, []);

  const activeItems = items.filter((item) => !item.unavailable);
  const totalQuantity = activeItems.reduce((sum, item) => sum + item.quantity, 0);
  const productCount = activeItems.length;
  const unavailableCount = items.length - activeItems.length;

  return (
    <BasketContext.Provider
      value={{
        items,
        hydrated,
        isReconciling,
        reconcileError,
        totalQuantity,
        productCount,
        unavailableCount,
        isInBasket,
        getQuantity,
        addToBasket,
        updateQuantity,
        removeFromBasket,
        removeUnavailableItems,
        clearBasket,
        reconcileBasket,
      }}
    >
      {children}
      <div role="status" aria-live="polite" className="sr-only">
        {announcement}
      </div>
    </BasketContext.Provider>
  );
}

export function useBasket() {
  return useContext(BasketContext);
}
