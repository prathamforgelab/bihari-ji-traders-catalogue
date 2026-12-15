"use client";

import React from "react";
import Link from "next/link";
import { Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { useBasket, type BasketItemInput } from "./BasketContext";

interface BasketControlsProps {
  item: BasketItemInput;
  variant: "card" | "detail";
}

export function BasketControls({ item, variant }: BasketControlsProps) {
  const {
    hydrated,
    totalQuantity,
    getQuantity,
    addToBasket,
    updateQuantity,
    removeFromBasket,
  } = useBasket();

  const quantity = hydrated ? getQuantity(item.id) : 0;

  if (variant === "card") {
    if (quantity === 0) {
      return (
        <button
          type="button"
          onClick={() => addToBasket(item, 1)}
          aria-label={`Add ${item.displayName} to basket`}
          className="inline-flex min-h-9 w-full items-center justify-center gap-1.5 rounded-lg border border-stone-200 bg-stone-50 px-2.5 py-1.5 text-xs font-semibold text-stone-800 transition hover:border-[#B91C1C]/50 hover:bg-red-50/70 hover:text-[#B91C1C]"
        >
          <ShoppingBag className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span className="truncate">Add to basket</span>
        </button>
      );
    }

    return (
      <div
        className="flex min-w-0 items-center justify-between gap-1 rounded-lg border border-[#B91C1C]/35 bg-red-50/60 px-1 py-1 sm:px-1.5"
        role="group"
        aria-label={`Basket controls for ${item.displayName}`}
      >
        <div className="flex min-w-0 items-center gap-0.5">
          <button
            type="button"
            onClick={() =>
              quantity <= 1
                ? removeFromBasket(item.id)
                : updateQuantity(item.id, quantity - 1)
            }
            aria-label={
              quantity <= 1
                ? `Remove ${item.displayName} from basket`
                : `Decrease quantity of ${item.displayName}`
            }
            className="inline-flex h-7 w-6 shrink-0 items-center justify-center rounded-md border border-stone-200 bg-white text-stone-700 transition hover:border-[#B91C1C] hover:text-[#B91C1C] sm:w-7"
          >
            <Minus className="h-3 w-3" aria-hidden="true" />
          </button>
          <span
            aria-label={`Quantity in basket: ${quantity}`}
            className="min-w-5 px-0.5 text-center font-mono text-xs font-bold text-stone-900 sm:min-w-6 sm:px-1"
          >
            {quantity}
          </span>
          <button
            type="button"
            disabled={quantity >= 99}
            onClick={() => updateQuantity(item.id, quantity + 1)}
            aria-label={`Increase quantity of ${item.displayName}`}
            className="inline-flex h-7 w-6 shrink-0 items-center justify-center rounded-md border border-stone-200 bg-white text-stone-700 transition hover:border-[#B91C1C] hover:text-[#B91C1C] disabled:opacity-40 sm:w-7"
          >
            <Plus className="h-3 w-3" aria-hidden="true" />
          </button>
        </div>

        <button
          type="button"
          onClick={() => removeFromBasket(item.id)}
          aria-label={`Remove ${item.displayName} from basket`}
          title="Remove from basket"
          className="inline-flex h-7 shrink-0 items-center gap-1 rounded-md px-1 text-[11px] font-semibold text-[#B91C1C] transition hover:bg-white sm:px-1.5"
        >
          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
          <span className="sr-only sm:not-sr-only">Remove</span>
        </button>
      </div>
    );
  }

  // Product detail variant
  if (quantity === 0) {
    return (
      <button
        type="button"
        onClick={() => addToBasket(item, 1)}
        aria-label={`Add ${item.displayName} to basket`}
        className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg bg-[#B91C1C] px-4 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-[#991B1B]"
      >
        <ShoppingBag className="h-4 w-4" aria-hidden="true" />
        <span>Add to basket</span>
      </button>
    );
  }

  return (
    <div
      className="flex flex-wrap items-center gap-2"
      role="group"
      aria-label={`Basket controls for ${item.displayName}`}
    >
      <div className="inline-flex items-center rounded-lg border border-stone-300 bg-white p-0.5">
        <button
          type="button"
          disabled={quantity <= 1}
          onClick={() => updateQuantity(item.id, quantity - 1)}
          aria-label={`Decrease quantity of ${item.displayName}`}
          className="inline-flex h-8 w-8 items-center justify-center rounded-md text-stone-700 transition hover:bg-stone-100 disabled:opacity-40"
        >
          <Minus className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
        <span
          aria-label={`Quantity in basket: ${quantity}`}
          className="min-w-8 px-2 text-center font-mono text-xs font-bold text-stone-900"
        >
          {quantity}
        </span>
        <button
          type="button"
          disabled={quantity >= 99}
          onClick={() => updateQuantity(item.id, quantity + 1)}
          aria-label={`Increase quantity of ${item.displayName}`}
          className="inline-flex h-8 w-8 items-center justify-center rounded-md text-stone-700 transition hover:bg-stone-100 disabled:opacity-40"
        >
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>

      <button
        type="button"
        onClick={() => removeFromBasket(item.id)}
        aria-label={`Remove ${item.displayName} from basket`}
        className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-[#B91C1C] transition hover:bg-red-100"
      >
        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Remove from basket</span>
      </button>

      <Link
        href="/basket"
        className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-xs font-semibold text-stone-800 transition hover:bg-stone-50"
      >
        <ShoppingBag className="h-3.5 w-3.5 text-[#B91C1C]" aria-hidden="true" />
        <span>View basket ({totalQuantity})</span>
      </Link>
    </div>
  );
}
