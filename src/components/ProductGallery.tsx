"use client";

import React, { useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, ImageOff } from "lucide-react";

export interface GalleryImageItem {
  id: string;
  url: string;
  alt: string;
  role: string;
  sourceUrl: string | null;
}

export function ProductGallery({
  images,
  productName,
  modelCode,
}: {
  images: GalleryImageItem[];
  productName: string;
  modelCode?: string | null;
}) {
  const [activeIndex, setActiveIndex] = useState(0);

  if (images.length === 0) {
    return (
      <div className="flex aspect-square w-full flex-col items-center justify-center rounded-2xl border border-stone-200 bg-stone-50 p-8 text-center text-stone-400">
        <ImageOff className="h-12 w-12" aria-hidden="true" />
        <p className="mt-3 text-sm font-semibold text-stone-600">
          Verified product image pending
        </p>
        <p className="mt-1 max-w-xs text-xs text-stone-500">
          Exact-model imagery for {productName}{modelCode ? ` (${modelCode})` : ""} has not yet been verified.
        </p>
      </div>
    );
  }

  const current = images[Math.min(activeIndex, images.length - 1)];

  const goPrev = () =>
    setActiveIndex((i) => (i - 1 + images.length) % images.length);
  const goNext = () => setActiveIndex((i) => (i + 1) % images.length);

  return (
    <div className="space-y-3">
      {/* Main Reserved Square Image Container */}
      <div className="relative aspect-square w-full overflow-hidden rounded-2xl border border-stone-200 bg-white">
        <Image
          src={current.url}
          alt={current.alt}
          fill
          priority
          sizes="(max-width: 1024px) 100vw, 50vw"
          className="object-contain p-6"
        />

        {images.length > 1 && (
          <>
            <button
              type="button"
              onClick={goPrev}
              aria-label="Previous product image"
              className="absolute left-3 top-1/2 inline-flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-stone-200 bg-white/95 text-stone-700 shadow-sm transition hover:border-[#B91C1C] hover:text-[#B91C1C]"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={goNext}
              aria-label="Next product image"
              className="absolute right-3 top-1/2 inline-flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-stone-200 bg-white/95 text-stone-700 shadow-sm transition hover:border-[#B91C1C] hover:text-[#B91C1C]"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
            <span className="absolute bottom-3 right-3 rounded-full bg-stone-900/75 px-2.5 py-0.5 font-mono text-[11px] font-medium text-white">
              {activeIndex + 1} / {images.length}
            </span>
          </>
        )}
      </div>

      {/* Thumbnail Strip */}
      {images.length > 1 && (
        <div
          className="flex gap-2.5 overflow-x-auto pb-1"
          role="list"
          aria-label="Product views"
        >
          {images.map((img, idx) => {
            const active = idx === activeIndex;
            return (
              <button
                key={img.id}
                type="button"
                onClick={() => setActiveIndex(idx)}
                aria-label={`View image ${idx + 1}: ${img.role}`}
                aria-current={active ? "true" : undefined}
                className={`relative h-16 w-16 shrink-0 overflow-hidden rounded-xl border-2 bg-white transition sm:h-20 sm:w-20 ${
                  active
                    ? "border-[#B91C1C] ring-2 ring-[#B91C1C]/20"
                    : "border-stone-200 hover:border-stone-400"
                }`}
              >
                <Image
                  src={img.url}
                  alt={img.alt}
                  fill
                  sizes="80px"
                  className="object-contain p-1.5"
                />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
