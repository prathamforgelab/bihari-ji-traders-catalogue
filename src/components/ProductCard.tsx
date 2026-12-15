"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { Heart, Flame, ImageOff } from "lucide-react";
import type { CatalogProductCard } from "@/lib/catalog-queries";
import { getDisplayMrp, getPublicModelReference } from "@/lib/format";
import { BasketControls } from "./BasketControls";
import { useSavedShortlist } from "./SavedShortlistContext";

interface ProductCardProps {
  product: CatalogProductCard;
  priorityImage?: boolean;
}

export function ProductCard({ product, priorityImage = false }: ProductCardProps) {
  const { isSaved, toggleSaved } = useSavedShortlist();
  const saved = isSaved(product.id);

  const displayMrp = getDisplayMrp(product.mrpPaise, product.mrpStatus);
  const publicModelReference = getPublicModelReference(
    product.brand,
    product.modelCode
  );

  const quickSpec = [
    product.capacityValue && product.capacityUnit
      ? `${product.capacityValue} ${product.capacityUnit}`
      : product.diameterCm
        ? `${product.diameterCm} cm`
        : null,
    product.material,
  ]
    .filter(Boolean)
    .join(" • ");

  return (
    <article className="group relative flex flex-col overflow-hidden rounded-xl border border-stone-200/90 bg-white transition duration-200 hover:-translate-y-0.5 hover:border-stone-300 hover:shadow-md">
      {/* Top brand badge & shortlist toggle */}
      <div className="flex items-center justify-between gap-2 px-3 pt-3">
        <span className="inline-flex items-center rounded-md bg-stone-100 px-2 py-0.5 text-[11px] font-semibold tracking-wide text-stone-700">
          {product.brand}
        </span>

        <button
          type="button"
          onClick={() =>
            toggleSaved({
              id: product.id,
              slug: product.slug,
              displayName: product.displayName,
              modelCode: publicModelReference ?? "",
              brand: product.brand,
              imageUrl: product.primaryImageUrl,
            })
          }
          aria-label={
            saved
              ? `Remove ${product.displayName} from saved shortlist`
              : `Save ${product.displayName} to shortlist`
          }
          className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-stone-200 bg-white text-stone-500 transition hover:border-[#B91C1C]/40 hover:text-[#B91C1C]"
        >
          <Heart
            className={`h-4 w-4 ${saved ? "fill-[#B91C1C] text-[#B91C1C]" : ""}`}
            aria-hidden="true"
          />
        </button>
      </div>

      {/* Reserved 1:1 Image Frame with object-contain */}
      <Link
        href={`/product/${product.slug}`}
        className="relative mx-3 mt-2 aspect-square overflow-hidden rounded-lg bg-white"
      >
        {product.primaryImageUrl ? (
          <Image
            src={product.primaryImageUrl}
            alt={product.primaryImageAlt || product.displayName}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            priority={priorityImage}
            className="object-contain p-3 transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-1.5 bg-stone-50 text-stone-400">
            <ImageOff className="h-7 w-7" aria-hidden="true" />
            <span className="text-[11px] font-medium">Image pending review</span>
          </div>
        )}
      </Link>

      {/* Content */}
      <div className="flex flex-1 flex-col justify-between gap-3 p-3.5 pt-2.5">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-1.5">
            {publicModelReference && (
              <span className="rounded bg-red-50 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-[#B91C1C]">
                {publicModelReference}
              </span>
            )}
            {product.inductionCompatible === "true" && (
              <span className="inline-flex items-center gap-0.5 rounded bg-stone-100 px-1.5 py-0.5 text-[10px] font-medium text-stone-700">
                <Flame className="h-3 w-3 text-amber-600" aria-hidden="true" />
                Induction
              </span>
            )}
          </div>

          <h3 className="line-clamp-2 text-sm font-semibold leading-snug text-stone-900">
            <Link
              href={`/product/${product.slug}`}
              className="hover:text-[#B91C1C] focus-visible:outline-none"
            >
              {product.displayName}
            </Link>
          </h3>

          {quickSpec && (
            <p className="line-clamp-1 text-xs text-stone-500">{quickSpec}</p>
          )}
        </div>

        <div className="space-y-2.5 border-t border-stone-100 pt-2.5">
          <div className="flex items-baseline justify-between gap-2">
            {displayMrp ? (
              <div>
                <span className="block text-[10px] font-medium uppercase tracking-wider text-stone-500">
                  Official MRP
                </span>
                <span className="font-mono text-base font-bold text-stone-900">
                  {displayMrp}
                </span>
              </div>
            ) : (
              <div>
                <span className="block text-[10px] font-medium uppercase tracking-wider text-stone-400">
                  Official MRP
                </span>
                <span className="text-xs font-medium text-stone-500">
                  Pending verification
                </span>
              </div>
            )}

            <Link
              href={`/product/${product.slug}`}
              className="shrink-0 whitespace-nowrap text-xs font-semibold text-[#B91C1C] hover:underline"
            >
              Inspect →
            </Link>
          </div>

          <BasketControls
            variant="card"
            item={{
              id: product.id,
              slug: product.slug,
              displayName: product.displayName,
              modelCode: publicModelReference ?? "",
              brand: product.brand,
              imageUrl: product.primaryImageUrl,
              mrpPaise: product.mrpPaise,
              mrpStatus: product.mrpStatus,
            }}
          />
        </div>
      </div>
    </article>
  );
}
