"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { Heart, Trash2, ArrowRight } from "lucide-react";
import { useSavedShortlist } from "@/components/SavedShortlistContext";
import { getPublicModelReference } from "@/lib/format";

export default function SavedShortlistPage() {
  const { items, toggleSaved, clearSaved } = useSavedShortlist();

  return (
    <div className="bg-[#FCFBF9] py-10">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-stone-200 pb-5">
          <div>
            <h1 className="font-display text-2xl font-extrabold text-stone-900 sm:text-3xl">
              Saved Product Shortlist
            </h1>
            <p className="mt-1 text-sm text-stone-600">
              Keep products you want to compare or ask Bihari Ji Traders about in a local browser shortlist.
            </p>
          </div>

          {items.length > 0 && (
            <button
              type="button"
              onClick={clearSaved}
              className="inline-flex items-center gap-1.5 rounded-lg border border-stone-300 bg-white px-3.5 py-2 text-xs font-semibold text-stone-700 hover:bg-stone-50"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Clear shortlist</span>
            </button>
          )}
        </div>

        {items.length > 0 ? (
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((item) => (
              <div
                key={item.id}
                className="flex flex-col justify-between rounded-xl border border-stone-200 bg-white p-4 shadow-xs"
              >
                <div className="flex items-start gap-3">
                  <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-lg border border-stone-100 bg-white">
                    {item.imageUrl ? (
                      <Image
                        src={item.imageUrl}
                        alt={item.displayName}
                        fill
                        sizes="80px"
                        className="object-contain p-1.5"
                      />
                    ) : null}
                  </div>
                  <div className="min-w-0 flex-1">
                    {getPublicModelReference(item.brand, item.modelCode) && <span className="inline-block rounded bg-red-50 px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#B91C1C]">{getPublicModelReference(item.brand, item.modelCode)}</span>}
                    <p className="mt-1 text-xs font-medium text-stone-500">
                      {item.brand}
                    </p>
                    <Link
                      href={`/product/${item.slug}`}
                      className="mt-0.5 line-clamp-2 text-sm font-semibold text-stone-900 hover:text-[#B91C1C]"
                    >
                      {item.displayName}
                    </Link>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-stone-100 pt-3">
                  <Link
                    href={`/product/${item.slug}`}
                    className="text-xs font-semibold text-[#B91C1C] hover:underline"
                  >
                    View specifications →
                  </Link>
                  <button
                    type="button"
                    onClick={() => toggleSaved(item)}
                    className="text-xs font-medium text-stone-500 hover:text-stone-900"
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="mt-10 flex flex-col items-center rounded-2xl border border-dashed border-stone-300 bg-white px-6 py-16 text-center">
            <Heart className="h-10 w-10 text-stone-300" aria-hidden="true" />
            <h2 className="mt-3 font-display text-lg font-bold text-stone-900">
              No saved products yet
            </h2>
            <p className="mt-1 max-w-md text-sm text-stone-600">
              Click the heart icon on any product card or detail page to save models here for easy reference.
            </p>
            <Link
              href="/catalogue"
              className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#B91C1C] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#991B1B]"
            >
              <span>Browse Catalogue</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
