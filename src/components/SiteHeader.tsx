"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Search,
  MapPin,
  BookOpen,
  Heart,
  Menu,
  X,
  ChevronRight,
} from "lucide-react";
import type { CategorySummary } from "@/lib/catalog-queries";
import { BRAND_OPTIONS } from "@/db/taxonomy";
import { useSavedShortlist } from "./SavedShortlistContext";

interface SiteHeaderProps {
  storeName: string;
  locationText: string;
  announcementText: string;
  logoUrl: string | null;
  categories: CategorySummary[];
  initialQuery?: string;
}

export function SiteHeader({
  storeName,
  locationText,
  announcementText,
  logoUrl,
  categories,
  initialQuery = "",
}: SiteHeaderProps) {
  const router = useRouter();
  const { items: savedItems } = useSavedShortlist();
  const [query, setQuery] = useState(initialQuery);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (trimmed) {
      router.push(`/catalogue?q=${encodeURIComponent(trimmed)}`);
    } else {
      router.push("/catalogue");
    }
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-white shadow-[0_1px_0_0_rgba(28,25,23,0.08)]">
      {/* 1. Thin Red Announcement Strip */}
      <div className="bg-[#B91C1C] text-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-1.5 text-xs font-medium tracking-wide sm:px-6 lg:px-8">
          <p className="truncate">{announcementText}</p>
          <span className="hidden shrink-0 items-center gap-1.5 text-red-100 md:inline-flex">
            <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="max-w-xs truncate">{locationText}</span>
          </span>
        </div>
      </div>

      {/* 2. White Primary Header: Wordmark, Prominent Search, Utility Icons (Public Discovery Only) */}
      <div className="bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2.5 px-3.5 py-2.5 sm:px-6 sm:py-3 lg:flex-nowrap lg:gap-6 lg:px-8">
          {/* Mobile menu button + Brand Wordmark */}
          <div className="flex min-w-0 items-center gap-2">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-stone-200 text-stone-700 hover:bg-stone-50 lg:hidden"
              aria-label="Open category navigation menu"
            >
              <Menu className="h-4 w-4" />
            </button>

            <Link
              href="/"
              className="group flex min-w-0 items-center gap-2 rounded-md focus-visible:outline-none sm:gap-2.5"
            >
              {logoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={logoUrl}
                  alt={storeName}
                  className="h-9 w-auto max-w-[140px] object-contain sm:h-10"
                />
              ) : (
                <span
                  aria-hidden="true"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#B91C1C] text-white shadow-sm transition-transform group-hover:scale-105 sm:h-10 sm:w-10"
                >
                  <svg
                    viewBox="0 0 24 24"
                    className="h-5 w-5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M4 11h16" />
                    <path d="M5 11v4a5 5 0 0 0 5 5h4a5 5 0 0 0 5-5v-4" />
                    <path d="M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
                    <path d="M2 11h2" />
                    <path d="M20 11h2" />
                  </svg>
                </span>
              )}
              <div className="min-w-0 flex flex-col leading-tight">
                <span className="truncate font-display text-base font-bold tracking-tight text-stone-900 sm:text-xl">
                  {storeName}
                </span>
                <span className="truncate text-[10px] font-medium uppercase tracking-wider text-stone-500 sm:text-[11px]">
                  Hawkins Catalogue • Kanpur
                </span>
              </div>
            </Link>
          </div>

          {/* Public Header Utilities (NO Cart, NO Customer Login) */}
          <div className="flex shrink-0 items-center gap-1 sm:gap-2 lg:order-3">
            <Link
              href="/about#location"
              className="hidden items-center gap-1.5 rounded-lg px-2.5 py-2 text-xs font-medium text-stone-700 transition hover:bg-stone-100 xl:inline-flex"
              title="Store location & hours"
            >
              <MapPin className="h-4 w-4 text-[#B91C1C]" aria-hidden="true" />
              <span>Store Info</span>
            </Link>

            <Link
              href="/about#support"
              className="hidden items-center gap-1.5 rounded-lg px-2.5 py-2 text-xs font-medium text-stone-700 transition hover:bg-stone-100 md:inline-flex"
              title="Manuals, warranty & official support"
            >
              <BookOpen className="h-4 w-4 text-stone-600" aria-hidden="true" />
              <span>Support</span>
            </Link>

            <Link
              href="/saved"
              className="relative inline-flex h-9 items-center gap-1.5 rounded-lg border border-stone-200 px-2.5 text-xs font-semibold text-stone-700 transition hover:border-stone-300 hover:bg-stone-50 sm:h-10"
              aria-label={`Saved products shortlist (${savedItems.length} saved)`}
              title="Saved shortlist"
            >
              <Heart
                className={`h-4 w-4 ${
                  savedItems.length > 0
                    ? "fill-[#B91C1C] text-[#B91C1C]"
                    : "text-stone-600"
                }`}
                aria-hidden="true"
              />
              <span className="hidden sm:inline">Saved</span>
              {savedItems.length > 0 && (
                <span className="inline-flex min-w-[18px] items-center justify-center rounded-full bg-[#B91C1C] px-1.5 py-0.5 text-[10px] font-bold leading-none text-white">
                  {savedItems.length}
                </span>
              )}
            </Link>
          </div>

          {/* Prominent Search Bar */}
          <form
            onSubmit={handleSearchSubmit}
            role="search"
            aria-label="Search Hawkins catalogue"
            className="w-full lg:order-2 lg:max-w-xl lg:flex-1"
          >
            <label htmlFor="header-catalog-search" className="sr-only">
              Search by product name, model code, brand, or material
            </label>
            <div className="relative flex w-full items-center">
              <Search
                className="pointer-events-none absolute left-3.5 h-4 w-4 text-stone-400"
                aria-hidden="true"
              />
              <input
                id="header-catalog-search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search model code (CL50, FSS40) or product name..."
                className="h-11 w-full rounded-lg border border-stone-300 bg-stone-50/70 pl-10 pr-24 text-sm text-stone-900 placeholder:text-stone-500 transition focus:border-[#B91C1C] focus:bg-white focus:outline-none"
              />
              <button
                type="submit"
                className="absolute right-1.5 inline-flex h-8 items-center rounded-md bg-[#B91C1C] px-3.5 text-xs font-semibold text-white transition hover:bg-[#991B1B]"
              >
                Search
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* 3. Light-Gray Horizontal Category Navigation */}
      <nav
        aria-label="Primary catalogue categories"
        className="hidden border-t border-stone-200/80 bg-[#F4F3F0] lg:block"
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-4 sm:px-6 lg:px-8">
          <ul className="flex min-w-0 items-center gap-0.5 overflow-x-auto py-1">
            <li>
              <Link
                href="/catalogue"
                className="inline-flex whitespace-nowrap rounded-md px-2 py-1.5 text-[11.5px] font-semibold text-stone-900 transition hover:bg-white hover:text-[#B91C1C] xl:px-2.5 xl:text-xs"
              >
                All Catalogue
              </Link>
            </li>
            {categories.map((cat) => {
              const shortLabel =
                cat.slug === "accessories-parts"
                  ? "Accessories & Spares"
                  : cat.slug === "gift-sets"
                    ? "Gift Sets"
                    : cat.name;
              return (
                <li key={cat.id}>
                  <Link
                    href={`/category/${cat.slug}`}
                    title={cat.name}
                    className="inline-flex whitespace-nowrap rounded-md px-2 py-1.5 text-[11.5px] font-medium text-stone-700 transition hover:bg-white hover:text-[#B91C1C] xl:px-2.5 xl:text-xs"
                  >
                    {shortLabel}
                  </Link>
                </li>
              );
            })}
          </ul>

          <div className="flex shrink-0 items-center gap-0.5 border-l border-stone-300/70 pl-2.5">
            <span className="mr-0.5 text-[10.5px] font-semibold uppercase tracking-wider text-stone-500">
              Brands:
            </span>
            {BRAND_OPTIONS.filter((b) => b.slug !== "other-unbranded").map((b) => (
              <Link
                key={b.slug}
                href={`/brand/${b.slug}`}
                className="whitespace-nowrap rounded-md px-1.5 py-1.5 text-[11.5px] font-medium text-stone-700 transition hover:bg-white hover:text-[#B91C1C] xl:px-2 xl:text-xs"
              >
                {b.name}
              </Link>
            ))}
          </div>
        </div>
      </nav>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Catalogue navigation"
        >
          <div
            className="fixed inset-0 bg-stone-900/40 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative flex w-80 max-w-[85vw] flex-col overflow-y-auto bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-stone-200 px-4 py-3.5">
              <div>
                <p className="font-display text-base font-bold text-stone-900">
                  {storeName}
                </p>
                <p className="text-xs text-stone-500">Kanpur Nagar, UP</p>
              </div>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-stone-200 text-stone-700"
                aria-label="Close navigation menu"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="divide-y divide-stone-100 p-4">
              <div className="pb-4">
                <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-stone-500">
                  Browse Categories
                </p>
                <ul className="space-y-1">
                  <li>
                    <Link
                      href="/catalogue"
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex items-center justify-between rounded-lg px-2.5 py-2 text-sm font-semibold text-stone-900 hover:bg-stone-50"
                    >
                      <span>All Catalogue</span>
                      <ChevronRight className="h-4 w-4 text-stone-400" />
                    </Link>
                  </li>
                  {categories.map((cat) => (
                    <li key={cat.id}>
                      <Link
                        href={`/category/${cat.slug}`}
                        onClick={() => setMobileMenuOpen(false)}
                        className="flex items-center justify-between rounded-lg px-2.5 py-2 text-sm text-stone-700 hover:bg-stone-50"
                      >
                        <span>{cat.name}</span>
                        <span className="text-xs text-stone-400">
                          {cat.publishedCount}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="py-4">
                <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-stone-500">
                  Brands
                </p>
                <div className="grid grid-cols-2 gap-1.5">
                  {BRAND_OPTIONS.map((b) => (
                    <Link
                      key={b.slug}
                      href={`/brand/${b.slug}`}
                      onClick={() => setMobileMenuOpen(false)}
                      className="rounded-lg border border-stone-200 px-3 py-2 text-xs font-medium text-stone-700 hover:border-[#B91C1C] hover:text-[#B91C1C]"
                    >
                      {b.name}
                    </Link>
                  ))}
                </div>
              </div>

              <div className="pt-4 space-y-1">
                <Link
                  href="/saved"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block rounded-lg px-2.5 py-2 text-sm text-stone-700 hover:bg-stone-50"
                >
                  Saved Shortlist ({savedItems.length})
                </Link>
                <Link
                  href="/about"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block rounded-lg px-2.5 py-2 text-sm text-stone-700 hover:bg-stone-50"
                >
                  Store Info &amp; Support
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
