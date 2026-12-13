"use client";

import React, { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import {
  SlidersHorizontal,
  X,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  SearchX,
} from "lucide-react";
import type {
  CatalogProductCard,
  CategorySummary,
  DynamicFacets,
} from "@/lib/catalog-queries";
import { brandToSlug, type BrandOption } from "@/db/taxonomy";
import { ProductCard } from "./ProductCard";

interface CatalogBrowserProps {
  basePath?: string;
  lockedCategorySlug?: string;
  lockedBrandSlug?: string;
  categories: CategorySummary[];
  brandOptions: BrandOption[];
  facets: DynamicFacets;
  items: CatalogProductCard[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  activeFilters: {
    q?: string;
    brand?: string;
    category?: string;
    subcategory?: string;
    induction?: string;
    material?: string;
    finish?: string;
    productType?: string;
    capacityBucket?: string;
    sort?: string;
  };
}

export function CatalogBrowser({
  basePath,
  lockedCategorySlug,
  lockedBrandSlug,
  categories,
  brandOptions,
  facets,
  items,
  total,
  page,
  pageSize,
  totalPages,
  activeFilters,
}: CatalogBrowserProps) {
  const router = useRouter();
  const pathname = usePathname();
  const targetPath = basePath || pathname;
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [isPending, startTransition] = useTransition();

  const updateFilter = (
    updates: Record<string, string | undefined | null>,
    resetPage = true
  ) => {
    const params = new URLSearchParams();
    const merged: Record<string, string | undefined> = {
      q: activeFilters.q,
      brand: lockedBrandSlug ? undefined : activeFilters.brand,
      category: lockedCategorySlug ? undefined : activeFilters.category,
      subcategory: activeFilters.subcategory,
      induction: activeFilters.induction,
      material: activeFilters.material,
      finish: activeFilters.finish,
      productType: activeFilters.productType,
      capacity: activeFilters.capacityBucket,
      sort: activeFilters.sort,
      page: resetPage ? undefined : String(page),
    };

    for (const [k, v] of Object.entries(updates)) {
      merged[k] = v ?? undefined;
    }
    if (resetPage) merged.page = undefined;

    for (const [k, v] of Object.entries(merged)) {
      if (v && v.trim()) params.set(k, v.trim());
    }

    const qs = params.toString();
    startTransition(() => {
      router.push(qs ? `${targetPath}?${qs}` : targetPath);
    });
    setMobileDrawerOpen(false);
  };

  const activeCategoryObj = categories.find(
    (c) => c.slug === (lockedCategorySlug || activeFilters.category)
  );

  const activeChips: Array<{ key: string; label: string }> = [];
  if (activeFilters.q) activeChips.push({ key: "q", label: `Search: "${activeFilters.q}"` });
  if (!lockedBrandSlug && activeFilters.brand)
    activeChips.push({ key: "brand", label: `Brand: ${activeFilters.brand}` });
  if (!lockedCategorySlug && activeFilters.category)
    activeChips.push({
      key: "category",
      label: `Category: ${activeCategoryObj?.name ?? activeFilters.category}`,
    });
  if (activeFilters.subcategory) {
    const subName =
      activeCategoryObj?.subcategories.find(
        (s) => s.slug === activeFilters.subcategory
      )?.name ?? activeFilters.subcategory;
    activeChips.push({ key: "subcategory", label: `Series: ${subName}` });
  }
  if (activeFilters.induction === "true")
    activeChips.push({ key: "induction", label: "Induction Compatible" });
  if (activeFilters.material)
    activeChips.push({ key: "material", label: `Material: ${activeFilters.material}` });
  if (activeFilters.finish)
    activeChips.push({ key: "finish", label: `Finish: ${activeFilters.finish}` });
  if (activeFilters.productType)
    activeChips.push({ key: "productType", label: `Type: ${activeFilters.productType}` });
  if (activeFilters.capacityBucket)
    activeChips.push({
      key: "capacity",
      label:
        activeFilters.capacityBucket === "small"
          ? "Capacity: Under 2.5L"
          : activeFilters.capacityBucket === "medium"
            ? "Capacity: 2.5L – 4.5L"
            : "Capacity: 5L & Above",
    });

  const filterPanelContent = (
    <div className="space-y-6 text-sm">
      {!lockedCategorySlug && (
        <div>
          <h3 className="mb-2.5 text-xs font-bold uppercase tracking-wider text-stone-900">
            Category
          </h3>
          <ul className="space-y-1">
            <li>
              <button
                type="button"
                onClick={() =>
                  updateFilter({ category: undefined, subcategory: undefined })
                }
                className={`w-full rounded-lg px-2.5 py-1.5 text-left text-xs transition ${
                  !activeFilters.category
                    ? "bg-[#B91C1C] font-semibold text-white"
                    : "text-stone-700 hover:bg-stone-100"
                }`}
              >
                All Categories
              </button>
            </li>
            {categories.map((cat) => (
              <li key={cat.id}>
                <button
                  type="button"
                  onClick={() =>
                    updateFilter({ category: cat.slug, subcategory: undefined })
                  }
                  className={`flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-xs transition ${
                    activeFilters.category === cat.slug
                      ? "bg-[#B91C1C] font-semibold text-white"
                      : "text-stone-700 hover:bg-stone-100"
                  }`}
                >
                  <span>{cat.name}</span>
                  <span
                    className={
                      activeFilters.category === cat.slug
                        ? "text-red-100"
                        : "text-stone-400"
                    }
                  >
                    {cat.publishedCount}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {activeCategoryObj && activeCategoryObj.subcategories.length > 0 && (
        <div>
          <h3 className="mb-2.5 text-xs font-bold uppercase tracking-wider text-stone-900">
            Series &amp; Subcategory
          </h3>
          <ul className="space-y-1">
            <li>
              <button
                type="button"
                onClick={() => updateFilter({ subcategory: undefined })}
                className={`w-full rounded-lg px-2.5 py-1.5 text-left text-xs transition ${
                  !activeFilters.subcategory
                    ? "bg-stone-900 font-semibold text-white"
                    : "text-stone-700 hover:bg-stone-100"
                }`}
              >
                All in {activeCategoryObj.name}
              </button>
            </li>
            {activeCategoryObj.subcategories.map((sub) => (
              <li key={sub.id}>
                <button
                  type="button"
                  onClick={() => updateFilter({ subcategory: sub.slug })}
                  className={`flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-xs transition ${
                    activeFilters.subcategory === sub.slug
                      ? "bg-[#B91C1C] font-semibold text-white"
                      : "text-stone-700 hover:bg-stone-100"
                  }`}
                >
                  <span className="truncate pr-2">{sub.name}</span>
                  <span
                    className={
                      activeFilters.subcategory === sub.slug
                        ? "text-red-100"
                        : "text-stone-400"
                    }
                  >
                    {sub.publishedCount}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {!lockedBrandSlug && facets.brands.length > 0 && (
        <div>
          <h3 className="mb-2.5 text-xs font-bold uppercase tracking-wider text-stone-900">
            Brand
          </h3>
          <ul className="space-y-1">
            {brandOptions.map((b) => {
              const matched = facets.brands.find((fb) => fb.value === b.name);
              if (!matched) return null;
              const isSelected =
                activeFilters.brand === b.slug || activeFilters.brand === b.name;
              return (
                <li key={b.slug}>
                  <button
                    type="button"
                    onClick={() =>
                      updateFilter({
                        brand: isSelected ? undefined : brandToSlug(b.name),
                      })
                    }
                    className={`flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-xs transition ${
                      isSelected
                        ? "bg-[#B91C1C] font-semibold text-white"
                        : "text-stone-700 hover:bg-stone-100"
                    }`}
                  >
                    <span>{b.name}</span>
                    <span className={isSelected ? "text-red-100" : "text-stone-400"}>
                      {matched.count}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {facets.inductionOptions.length > 0 && (
        <div>
          <h3 className="mb-2.5 text-xs font-bold uppercase tracking-wider text-stone-900">
            Cooktop Compatibility
          </h3>
          <button
            type="button"
            onClick={() =>
              updateFilter({
                induction:
                  activeFilters.induction === "true" ? undefined : "true",
              })
            }
            className={`flex w-full items-center justify-between rounded-lg border px-2.5 py-2 text-left text-xs transition ${
              activeFilters.induction === "true"
                ? "border-[#B91C1C] bg-red-50 font-semibold text-[#B91C1C]"
                : "border-stone-200 text-stone-700 hover:bg-stone-50"
            }`}
          >
            <span>Induction Compatible Only</span>
            <span className="text-stone-500">
              {facets.inductionOptions[0]?.count ?? 0}
            </span>
          </button>
        </div>
      )}

      {facets.hasCapacityFilter && (
        <div>
          <h3 className="mb-2.5 text-xs font-bold uppercase tracking-wider text-stone-900">
            Capacity (Litres)
          </h3>
          <ul className="space-y-1">
            {[
              { key: "small", label: "Small (Under 2.5 L)" },
              { key: "medium", label: "Medium (2.5 L – 4.5 L)" },
              { key: "large", label: "Large (5 L & Above)" },
            ].map((b) => {
              const isSelected = activeFilters.capacityBucket === b.key;
              return (
                <li key={b.key}>
                  <button
                    type="button"
                    onClick={() =>
                      updateFilter({ capacity: isSelected ? undefined : b.key })
                    }
                    className={`w-full rounded-lg px-2.5 py-1.5 text-left text-xs transition ${
                      isSelected
                        ? "bg-[#B91C1C] font-semibold text-white"
                        : "text-stone-700 hover:bg-stone-100"
                    }`}
                  >
                    {b.label}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {facets.productTypes.length > 1 && (
        <div>
          <h3 className="mb-2.5 text-xs font-bold uppercase tracking-wider text-stone-900">
            Product Type
          </h3>
          <ul className="max-h-48 space-y-1 overflow-y-auto pr-1">
            {facets.productTypes.map((pt) => {
              const isSelected = activeFilters.productType === pt.value;
              return (
                <li key={pt.value}>
                  <button
                    type="button"
                    onClick={() =>
                      updateFilter({
                        productType: isSelected ? undefined : pt.value,
                      })
                    }
                    className={`flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-xs transition ${
                      isSelected
                        ? "bg-[#B91C1C] font-semibold text-white"
                        : "text-stone-700 hover:bg-stone-100"
                    }`}
                  >
                    <span className="truncate pr-2">{pt.value}</span>
                    <span className={isSelected ? "text-red-100" : "text-stone-400"}>
                      {pt.count}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {facets.materials.length > 1 && (
        <div>
          <h3 className="mb-2.5 text-xs font-bold uppercase tracking-wider text-stone-900">
            Material
          </h3>
          <ul className="space-y-1">
            {facets.materials.map((m) => {
              const isSelected = activeFilters.material === m.value;
              return (
                <li key={m.value}>
                  <button
                    type="button"
                    onClick={() =>
                      updateFilter({ material: isSelected ? undefined : m.value })
                    }
                    className={`flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-xs transition ${
                      isSelected
                        ? "bg-[#B91C1C] font-semibold text-white"
                        : "text-stone-700 hover:bg-stone-100"
                    }`}
                  >
                    <span className="truncate pr-2">{m.value}</span>
                    <span className={isSelected ? "text-red-100" : "text-stone-400"}>
                      {m.count}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {facets.finishes.length > 1 && (
        <div>
          <h3 className="mb-2.5 text-xs font-bold uppercase tracking-wider text-stone-900">
            Finish / Coating
          </h3>
          <ul className="space-y-1">
            {facets.finishes.map((f) => {
              const isSelected = activeFilters.finish === f.value;
              return (
                <li key={f.value}>
                  <button
                    type="button"
                    onClick={() =>
                      updateFilter({ finish: isSelected ? undefined : f.value })
                    }
                    className={`flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-xs transition ${
                      isSelected
                        ? "bg-[#B91C1C] font-semibold text-white"
                        : "text-stone-700 hover:bg-stone-100"
                    }`}
                  >
                    <span className="truncate pr-2">{f.value}</span>
                    <span className={isSelected ? "text-red-100" : "text-stone-400"}>
                      {f.count}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );

  const startItem = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const endItem = Math.min(page * pageSize, total);

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-stone-200 bg-white px-4 py-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileDrawerOpen(true)}
            className="inline-flex items-center gap-2 rounded-lg border border-stone-300 bg-stone-50 px-3 py-2 text-xs font-semibold text-stone-800 hover:bg-stone-100 lg:hidden"
          >
            <SlidersHorizontal className="h-4 w-4 text-[#B91C1C]" aria-hidden="true" />
            <span>Filters</span>
            {activeChips.length > 0 && (
              <span className="rounded-full bg-[#B91C1C] px-1.5 py-0.5 text-[10px] font-bold text-white">
                {activeChips.length}
              </span>
            )}
          </button>

          <p
            role="status"
            aria-live="polite"
            className="text-xs font-medium text-stone-600 sm:text-sm"
          >
            {isPending ? (
              "Updating catalogue..."
            ) : total > 0 ? (
              <>
                Showing <span className="font-semibold text-stone-900">{startItem}–{endItem}</span> of{" "}
                <span className="font-semibold text-stone-900">{total}</span> products
              </>
            ) : (
              "No matching products found"
            )}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <ArrowUpDown className="h-4 w-4 text-stone-400" aria-hidden="true" />
          <label htmlFor="catalog-sort" className="sr-only">
            Sort products
          </label>
          <select
            id="catalog-sort"
            value={activeFilters.sort || "featured"}
            onChange={(e) => updateFilter({ sort: e.target.value })}
            className="rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-xs font-medium text-stone-800 focus:border-[#B91C1C] focus:outline-none"
          >
            <option value="featured">Featured &amp; Brand</option>
            <option value="name_asc">Name: A to Z</option>
            <option value="name_desc">Name: Z to A</option>
            <option value="brand">Brand</option>
            <option value="capacity_asc">Capacity: Low to High</option>
            <option value="capacity_desc">Capacity: High to Low</option>
            <option value="mrp_asc">Verified MRP: Low to High</option>
            <option value="mrp_desc">Verified MRP: High to Low</option>
          </select>
        </div>
      </div>

      {activeChips.length > 0 && (
        <div className="mb-5 flex flex-wrap items-center gap-2">
          {activeChips.map((chip) => (
            <button
              key={chip.key}
              type="button"
              onClick={() => updateFilter({ [chip.key]: undefined })}
              className="inline-flex items-center gap-1.5 rounded-full border border-red-200 bg-red-50 px-3 py-1 text-xs font-medium text-[#B91C1C] hover:bg-red-100"
            >
              <span>{chip.label}</span>
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          ))}
          <Link
            href={targetPath}
            className="text-xs font-semibold text-stone-600 underline-offset-2 hover:text-stone-900 hover:underline"
          >
            Clear all filters
          </Link>
        </div>
      )}

      <div className="flex gap-7">
        <aside
          aria-label="Product filters"
          className="hidden w-64 shrink-0 self-start rounded-xl border border-stone-200 bg-white p-4 lg:block"
        >
          {filterPanelContent}
        </aside>

        <div className="min-w-0 flex-1">
          {items.length > 0 ? (
            <>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {items.map((item, idx) => (
                  <ProductCard
                    key={item.id}
                    product={item}
                    priorityImage={idx < 4}
                  />
                ))}
              </div>

              {totalPages > 1 && (
                <nav
                  aria-label="Catalogue pagination"
                  className="mt-8 flex items-center justify-center gap-2"
                >
                  <button
                    type="button"
                    disabled={page <= 1}
                    onClick={() => updateFilter({ page: String(page - 1) }, false)}
                    className="inline-flex items-center gap-1 rounded-lg border border-stone-300 bg-white px-3 py-2 text-xs font-semibold text-stone-700 disabled:opacity-40 hover:bg-stone-50"
                  >
                    <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                    <span>Previous</span>
                  </button>

                  <span className="px-3 text-xs font-medium text-stone-600">
                    Page <strong className="text-stone-900">{page}</strong> of{" "}
                    <strong className="text-stone-900">{totalPages}</strong>
                  </span>

                  <button
                    type="button"
                    disabled={page >= totalPages}
                    onClick={() => updateFilter({ page: String(page + 1) }, false)}
                    className="inline-flex items-center gap-1 rounded-lg border border-stone-300 bg-white px-3 py-2 text-xs font-semibold text-stone-700 disabled:opacity-40 hover:bg-stone-50"
                  >
                    <span>Next</span>
                    <ChevronRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </nav>
              )}
            </>
          ) : (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-stone-300 bg-white px-6 py-16 text-center">
              <SearchX className="h-10 w-10 text-stone-400" aria-hidden="true" />
              <h2 className="mt-3 font-display text-lg font-bold text-stone-900">
                No matching Hawkins models found
              </h2>
              <p className="mt-1.5 max-w-md text-sm text-stone-600">
                Try clearing some attribute filters or searching by model code (such as{" "}
                <span className="font-mono font-semibold">CL50</span>,{" "}
                <span className="font-mono font-semibold">FSS40</span>, or{" "}
                <span className="font-mono font-semibold">IMM3T</span>).
              </p>
              <Link
                href={targetPath}
                className="mt-5 inline-flex items-center rounded-lg bg-[#B91C1C] px-4 py-2 text-xs font-semibold text-white hover:bg-[#991B1B]"
              >
                Reset filters
              </Link>
            </div>
          )}
        </div>
      </div>

      {mobileDrawerOpen && (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Filter catalogue"
        >
          <div
            className="fixed inset-0 bg-stone-900/40 backdrop-blur-xs"
            onClick={() => setMobileDrawerOpen(false)}
          />
          <div className="relative flex w-80 max-w-[85vw] flex-col overflow-y-auto bg-white p-5 shadow-2xl">
            <div className="mb-4 flex items-center justify-between border-b border-stone-200 pb-3">
              <h2 className="font-display text-base font-bold text-stone-900">
                Filter Products
              </h2>
              <button
                type="button"
                onClick={() => setMobileDrawerOpen(false)}
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-stone-200 text-stone-700"
                aria-label="Close filters"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {filterPanelContent}
          </div>
        </div>
      )}
    </div>
  );
}
