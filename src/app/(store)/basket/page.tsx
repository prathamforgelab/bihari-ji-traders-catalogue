"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  AlertTriangle,
  ArrowRight,
  ImageOff,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
} from "lucide-react";
import { useBasket } from "@/components/BasketContext";
import { getDisplayMrp, getPublicModelReference } from "@/lib/format";

export default function BasketPage() {
  const {
    items,
    hydrated,
    isReconciling,
    reconcileError,
    totalQuantity,
    productCount,
    unavailableCount,
    updateQuantity,
    removeFromBasket,
    removeUnavailableItems,
    clearBasket,
    reconcileBasket,
  } = useBasket();

  useEffect(() => {
    if (hydrated && items.length > 0) {
      void reconcileBasket();
    }
    // Re-check live catalogue state when visiting /basket
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hydrated]);

  const activeItems = items.filter((item) => !item.unavailable);
  const unavailableItems = items.filter((item) => item.unavailable);

  return (
    <div className="bg-[#FCFBF9] py-10">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-stone-200 pb-5">
          <div>
            <h1 className="font-display text-2xl font-extrabold text-stone-900 sm:text-3xl">
              Product Basket
            </h1>
            <p className="mt-1 max-w-2xl text-sm text-stone-600">
              Keep a local list of products and quantities you want to review or compare in your browser across visits — no customer account required.
            </p>
            <p className="mt-1 text-xs text-stone-500">
              Informational showcase list only: no online checkout, payment processing, or inventory reservation.
            </p>
          </div>

          {hydrated && items.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-stone-100 px-3 py-1.5 text-xs font-semibold text-stone-700">
                {totalQuantity} {totalQuantity === 1 ? "item" : "items"} · {productCount}{" "}
                {productCount === 1 ? "model" : "models"}
              </span>
              <button
                type="button"
                onClick={clearBasket}
                className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-stone-300 bg-white px-3.5 py-2 text-xs font-semibold text-stone-700 transition hover:bg-stone-50"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Clear basket</span>
              </button>
            </div>
          )}
        </div>

        {!hydrated ? (
          <div
            role="status"
            aria-live="polite"
            className="mt-8 space-y-3 rounded-2xl border border-stone-200 bg-white p-6"
          >
            <p className="text-sm font-medium text-stone-600">
              Loading your saved basket...
            </p>
            <div className="h-20 animate-pulse rounded-xl bg-stone-100" />
            <div className="h-20 animate-pulse rounded-xl bg-stone-100" />
          </div>
        ) : items.length === 0 ? (
          <div className="mt-10 flex flex-col items-center rounded-2xl border border-dashed border-stone-300 bg-white px-6 py-16 text-center">
            <ShoppingBag className="h-10 w-10 text-stone-300" aria-hidden="true" />
            <h2 className="mt-3 font-display text-lg font-bold text-stone-900">
              Your basket is empty
            </h2>
            <p className="mt-1 max-w-md text-sm text-stone-600">
              Use &ldquo;Add to basket&rdquo; on any product card or product detail page to collect models and quantities here.
            </p>
            <Link
              href="/catalogue"
              className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#B91C1C] px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-[#991B1B]"
            >
              <span>Browse Catalogue</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        ) : (
          <div className="mt-6 space-y-6">
            {isReconciling && (
              <p
                role="status"
                aria-live="polite"
                className="text-xs font-medium text-stone-500"
              >
                Verifying basket items against the public catalogue...
              </p>
            )}

            {reconcileError && (
              <div
                role="status"
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs text-amber-950"
              >
                <span>
                  Live catalogue verification could not be completed right now. Showing your locally saved entries.
                </span>
                <button
                  type="button"
                  onClick={() => void reconcileBasket()}
                  className="rounded-lg border border-amber-400 bg-white px-3 py-1.5 font-semibold text-amber-950 hover:bg-amber-100"
                >
                  Retry check
                </button>
              </div>
            )}

            {unavailableCount > 0 && (
              <div
                role="alert"
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs text-amber-950"
              >
                <div className="flex items-start gap-2">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
                  <span>
                    {unavailableCount}{" "}
                    {unavailableCount === 1
                      ? "item in your basket is no longer listed in the public catalogue."
                      : "items in your basket are no longer listed in the public catalogue."}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={removeUnavailableItems}
                  className="rounded-lg border border-amber-400 bg-white px-3 py-1.5 font-semibold text-amber-950 transition hover:bg-amber-100"
                >
                  Remove unlisted {unavailableCount === 1 ? "item" : "items"}
                </button>
              </div>
            )}

            {activeItems.length > 0 && (
              <ul className="space-y-3" aria-label="Selected basket products">
                {activeItems.map((item) => {
                  const modelRef = getPublicModelReference(item.brand, item.modelCode);
                  const displayMrp = getDisplayMrp(item.mrpPaise, item.mrpStatus);

                  return (
                    <li
                      key={item.id}
                      className="flex flex-col justify-between gap-4 rounded-2xl border border-stone-200 bg-white p-4 shadow-xs sm:flex-row sm:items-center"
                    >
                      <div className="flex min-w-0 items-start gap-3.5">
                        <Link
                          href={`/product/${item.slug}`}
                          className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-stone-100 bg-white"
                        >
                          {item.imageUrl ? (
                            <Image
                              src={item.imageUrl}
                              alt={item.displayName}
                              fill
                              sizes="80px"
                              className="object-contain p-1.5"
                            />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center bg-stone-50 text-stone-400">
                              <ImageOff className="h-6 w-6" aria-hidden="true" />
                            </div>
                          )}
                        </Link>

                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="rounded bg-stone-100 px-2 py-0.5 text-[11px] font-semibold text-stone-700">
                              {item.brand}
                            </span>
                            {modelRef && (
                              <span className="rounded bg-red-50 px-1.5 py-0.5 font-mono text-[11px] font-bold text-[#B91C1C]">
                                {modelRef}
                              </span>
                            )}
                          </div>

                          <h2 className="text-sm font-semibold text-stone-900 sm:text-base">
                            <Link
                              href={`/product/${item.slug}`}
                              className="hover:text-[#B91C1C]"
                            >
                              {item.displayName}
                            </Link>
                          </h2>

                          <p className="text-xs text-stone-500">
                            {displayMrp
                              ? `Official MRP: ${displayMrp}`
                              : "Official MRP: Pending verification"}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-stone-100 pt-3 sm:justify-end sm:border-t-0 sm:pt-0">
                        <div
                          className="inline-flex items-center rounded-lg border border-stone-300 bg-white p-0.5"
                          role="group"
                          aria-label={`Quantity for ${item.displayName}`}
                        >
                          <button
                            type="button"
                            disabled={item.quantity <= 1}
                            onClick={() => updateQuantity(item.id, item.quantity - 1)}
                            aria-label={`Decrease quantity of ${item.displayName}`}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-md text-stone-700 transition hover:bg-stone-100 disabled:opacity-40"
                          >
                            <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                          <label htmlFor={`basket-qty-${item.id}`} className="sr-only">
                            Quantity for {item.displayName}
                          </label>
                          <input
                            id={`basket-qty-${item.id}`}
                            type="number"
                            min={1}
                            max={99}
                            inputMode="numeric"
                            value={item.quantity}
                            onChange={(e) => {
                              const parsed = parseInt(e.target.value, 10);
                              if (Number.isFinite(parsed) && parsed >= 1) {
                                updateQuantity(item.id, parsed);
                              }
                            }}
                            className="h-8 w-12 border-x border-stone-200 bg-transparent text-center font-mono text-xs font-bold text-stone-900 focus:outline-none"
                          />
                          <button
                            type="button"
                            disabled={item.quantity >= 99}
                            onClick={() => updateQuantity(item.id, item.quantity + 1)}
                            aria-label={`Increase quantity of ${item.displayName}`}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-md text-stone-700 transition hover:bg-stone-100 disabled:opacity-40"
                          >
                            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>

                        <div className="flex items-center gap-3">
                          <Link
                            href={`/product/${item.slug}`}
                            className="text-xs font-semibold text-[#B91C1C] hover:underline"
                          >
                            Details →
                          </Link>
                          <button
                            type="button"
                            onClick={() => removeFromBasket(item.id)}
                            aria-label={`Remove ${item.displayName} from basket`}
                            className="inline-flex min-h-8 items-center gap-1 rounded-lg border border-stone-200 px-2.5 py-1 text-xs font-semibold text-stone-700 transition hover:border-red-200 hover:bg-red-50 hover:text-[#B91C1C]"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Remove</span>
                          </button>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}

            {unavailableItems.length > 0 && (
              <section aria-labelledby="unlisted-basket-heading" className="space-y-3">
                <h2
                  id="unlisted-basket-heading"
                  className="text-xs font-bold uppercase tracking-wider text-stone-500"
                >
                  Removed from public catalogue ({unavailableItems.length})
                </h2>
                <ul className="space-y-2.5">
                  {unavailableItems.map((item) => {
                    const modelRef = getPublicModelReference(item.brand, item.modelCode);
                    return (
                      <li
                        key={item.id}
                        className="flex flex-col justify-between gap-3 rounded-2xl border border-stone-200 bg-stone-50/80 p-4 opacity-90 sm:flex-row sm:items-center"
                      >
                        <div className="min-w-0 space-y-1">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="rounded bg-stone-200 px-2 py-0.5 text-[11px] font-semibold text-stone-700">
                              {item.brand}
                            </span>
                            {modelRef && (
                              <span className="rounded bg-stone-200 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-stone-700">
                                {modelRef}
                              </span>
                            )}
                            <span className="rounded bg-amber-100 px-2 py-0.5 text-[11px] font-semibold text-amber-900">
                              Removed from catalogue
                            </span>
                          </div>
                          <p className="text-sm font-semibold text-stone-700 line-through decoration-stone-400">
                            {item.displayName}
                          </p>
                          <p className="text-xs text-stone-500">
                            Saved quantity: {item.quantity}. This listing is currently hidden, drafted, or removed from the public showcase.
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => removeFromBasket(item.id)}
                          aria-label={`Remove unlisted ${item.displayName} from basket`}
                          className="inline-flex min-h-9 shrink-0 items-center justify-center gap-1.5 rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-xs font-semibold text-stone-800 transition hover:border-red-200 hover:bg-red-50 hover:text-[#B91C1C]"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Remove</span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </section>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-stone-200 pt-5">
              <Link
                href="/catalogue"
                className="inline-flex items-center gap-2 text-xs font-semibold text-[#B91C1C] hover:underline"
              >
                <span>Continue browsing catalogue</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
              <Link
                href="/about#location"
                className="text-xs font-medium text-stone-600 hover:text-stone-900"
              >
                View showroom details &amp; hours →
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
