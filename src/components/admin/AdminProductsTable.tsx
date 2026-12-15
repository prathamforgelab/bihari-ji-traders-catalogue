"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Search, Eye, Pencil, AlertTriangle } from "lucide-react";
import { formatInrFromPaise } from "@/lib/format";

export interface AdminProductRowItem {
  id: string;
  slug: string;
  displayName: string;
  brand: string;
  modelCode: string;
  categoryId: string;
  categoryName: string | null;
  mrpPaise: number | null;
  mrpStatus: string;
  mrpVerifiedAt: string | null;
  visibility: string;
  needsReviewReason: string | null;
  updatedAt: string;
  imageCount: number;
  specCount: number;
}

export function AdminProductsTable({
  items,
  total,
  page,
  totalPages,
  categories,
  filters,
}: {
  items: AdminProductRowItem[];
  total: number;
  page: number;
  totalPages: number;
  categories: Array<{ id: string; name: string }>;
  filters: {
    q?: string;
    visibility?: string;
    mrpStatus?: string;
    brand?: string;
    categoryId?: string;
    reviewOnly?: boolean;
  };
}) {
  const router = useRouter();
  const currentQ = filters.q || "";
  const [prevQ, setPrevQ] = useState(currentQ);
  const [searchText, setSearchText] = useState(currentQ);
  if (currentQ !== prevQ) {
    setPrevQ(currentQ);
    setSearchText(currentQ);
  }
  const [busyId, setBusyId] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string>("");

  const pushFilter = (updates: Record<string, string | boolean | undefined>) => {
    const params = new URLSearchParams();
    const merged: Record<string, string | boolean | undefined> = {
      q: filters.q,
      visibility: filters.visibility,
      mrpStatus: filters.mrpStatus,
      brand: filters.brand,
      categoryId: filters.categoryId,
      reviewOnly: filters.reviewOnly ? "1" : undefined,
      ...updates,
    };
    for (const [k, v] of Object.entries(merged)) {
      if (v && v !== "all") {
        params.set(k, v === true ? "1" : String(v));
      }
    }
    const qs = params.toString();
    router.push(qs ? `/admin/products?${qs}` : "/admin/products");
  };

  const handleQuickPatch = async (
    id: string,
    patch: { visibility?: string }
  ) => {
    setBusyId(id);
    setStatusMessage("");
    try {
      const res = await fetch(`/api/admin/products/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      });
      if (!res.ok) {
        const d = (await res.json().catch(() => ({}))) as { error?: string };
        setStatusMessage(d.error || "Update failed");
        return;
      }
      setStatusMessage("Updated record successfully.");
      router.refresh();
    } catch (error) {
      setStatusMessage(
        error instanceof Error ? error.message : "Network error while updating product."
      );
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-stone-200 bg-white p-4">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            pushFilter({ q: searchText.trim() || undefined, page: undefined });
          }}
          className="grid gap-3 md:grid-cols-6"
        >
          <div className="relative md:col-span-2">
            <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-stone-400" />
            <input
              type="search"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              placeholder="Search model code or name..."
              className="h-10 w-full rounded-lg border border-stone-300 pl-9 pr-3 text-xs text-stone-900 focus:border-[#B91C1C] focus:outline-none"
            />
          </div>

          <select
            aria-label="Filter by visibility"
            value={filters.visibility || "all"}
            onChange={(e) =>
              pushFilter({ visibility: e.target.value, page: undefined })
            }
            className="h-10 rounded-lg border border-stone-300 px-2.5 text-xs text-stone-800"
          >
            <option value="all">All Visibility</option>
            <option value="published">Published</option>
            <option value="draft">Draft</option>
            <option value="hidden">Hidden</option>
          </select>

          <select
            aria-label="Filter by MRP status"
            value={filters.mrpStatus || "all"}
            onChange={(e) =>
              pushFilter({ mrpStatus: e.target.value, page: undefined })
            }
            className="h-10 rounded-lg border border-stone-300 px-2.5 text-xs text-stone-800"
          >
            <option value="all">All MRP States</option>
            <option value="verified">MRP Verified</option>
            <option value="pending">MRP Pending</option>
            <option value="unpublished">MRP Unpublished</option>
          </select>

          <select
            aria-label="Filter by category"
            value={filters.categoryId || "all"}
            onChange={(e) =>
              pushFilter({ categoryId: e.target.value, page: undefined })
            }
            className="h-10 rounded-lg border border-stone-300 px-2.5 text-xs text-stone-800"
          >
            <option value="all">All Categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>

          <button
            type="submit"
            className="h-10 rounded-lg bg-[#B91C1C] px-4 text-xs font-semibold text-white hover:bg-[#991B1B]"
          >
            Apply Filters
          </button>
        </form>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() =>
                pushFilter({
                  reviewOnly: filters.reviewOnly ? undefined : "1",
                  page: undefined,
                })
              }
              className={`rounded-full border px-3 py-1 font-semibold transition ${
                filters.reviewOnly
                  ? "border-amber-400 bg-amber-100 text-amber-950"
                  : "border-stone-200 bg-stone-50 text-stone-700 hover:bg-stone-100"
              }`}
            >
              Needs Review Queue Only
            </button>
            <Link
              href="/admin/products"
              className="rounded-full border border-stone-200 px-3 py-1 text-stone-600 hover:bg-stone-50"
            >
              Reset
            </Link>
          </div>
          <span className="font-medium text-stone-600">
            Showing {items.length} of {total} products
          </span>
        </div>
      </div>

      {statusMessage && (
        <div
          role="status"
          className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2 text-xs font-semibold text-emerald-900"
        >
          {statusMessage}
        </div>
      )}

      <div className="overflow-x-auto rounded-xl border border-stone-200 bg-white">
        <table className="min-w-full divide-y divide-stone-200 text-left text-xs">
          <thead className="bg-stone-50 text-[11px] font-bold uppercase tracking-wider text-stone-600">
            <tr>
              <th className="px-4 py-3">Model / Product</th>
              <th className="px-4 py-3">Brand &amp; Category</th>
              <th className="px-4 py-3">MRP &amp; Status</th>
              <th className="px-4 py-3">Visibility</th>
              <th className="px-4 py-3">Assets</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100">
            {items.map((item) => {
              const mrpDisplay = formatInrFromPaise(item.mrpPaise);
              return (
                <tr key={item.id} className="hover:bg-stone-50/60">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <span className="rounded bg-red-50 px-1.5 py-0.5 font-mono text-[11px] font-bold text-[#B91C1C]">
                        {item.modelCode}
                      </span>
                      {item.needsReviewReason && (
                        <span
                          title={item.needsReviewReason}
                          className="inline-flex items-center gap-1 rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold text-amber-900"
                        >
                          <AlertTriangle className="h-3 w-3" />
                          Review
                        </span>
                      )}
                    </div>
                    <p className="mt-1 font-semibold text-stone-900">
                      {item.displayName}
                    </p>
                  </td>

                  <td className="px-4 py-3 text-stone-700">
                    <p className="font-semibold">{item.brand}</p>
                    <p className="text-[11px] text-stone-500">
                      {item.categoryName}
                    </p>
                  </td>

                  <td className="px-4 py-3">
                    <p className="font-mono font-bold text-stone-900">
                      {mrpDisplay || "—"}
                    </p>
                    <span
                      className={`mt-0.5 inline-block rounded px-1.5 py-0.5 text-[10px] font-semibold uppercase ${
                        item.mrpStatus === "verified"
                          ? "bg-emerald-50 text-emerald-800"
                          : item.mrpStatus === "pending"
                            ? "bg-amber-50 text-amber-800"
                            : "bg-stone-100 text-stone-600"
                      }`}
                    >
                      {item.mrpStatus}
                    </span>
                  </td>

                  <td className="px-4 py-3">
                    <select
                      aria-label={`Visibility for ${item.modelCode}`}
                      disabled={busyId === item.id}
                      value={item.visibility}
                      onChange={(e) =>
                        handleQuickPatch(item.id, { visibility: e.target.value })
                      }
                      className="rounded-md border border-stone-300 bg-white px-2 py-1 text-[11px] font-semibold text-stone-800"
                    >
                      <option value="published">Published</option>
                      <option value="draft">Draft</option>
                      <option value="hidden">Hidden</option>
                    </select>
                  </td>

                  <td className="px-4 py-3 text-stone-600">
                    <span>{item.imageCount} imgs</span> •{" "}
                    <span>{item.specCount} specs</span>
                  </td>

                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex items-center gap-2">
                      <Link
                        href={`/admin/preview/${item.slug}`}
                        target="_blank"
                        className="inline-flex items-center gap-1 rounded border border-stone-200 px-2 py-1 text-[11px] font-medium text-stone-700 hover:bg-stone-100"
                      >
                        <Eye className="h-3 w-3" />
                        <span>Preview</span>
                      </Link>
                      <Link
                        href={`/admin/products/${item.id}`}
                        className="inline-flex items-center gap-1 rounded bg-stone-900 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-stone-800"
                      >
                        <Pencil className="h-3 w-3" />
                        <span>Edit</span>
                      </Link>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-between text-xs text-stone-600">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => pushFilter({ page: String(page - 1) })}
            className="rounded-lg border border-stone-300 bg-white px-3 py-1.5 font-semibold disabled:opacity-40"
          >
            ← Previous
          </button>
          <span>
            Page <strong>{page}</strong> of <strong>{totalPages}</strong>
          </span>
          <button
            type="button"
            disabled={page >= totalPages}
            onClick={() => pushFilter({ page: String(page + 1) })}
            className="rounded-lg border border-stone-300 bg-white px-3 py-1.5 font-semibold disabled:opacity-40"
          >
            Next →
          </button>
        </div>
      )}
    </div>
  );
}
