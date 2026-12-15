"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, AlertCircle } from "lucide-react";
import type { CategoryRow, SubcategoryRow } from "@/db";

export function CategoryManager({
  initialCategories,
  subcategories,
}: {
  initialCategories: CategoryRow[];
  subcategories: SubcategoryRow[];
}) {
  const router = useRouter();
  const [cats, setCats] = useState(initialCategories);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [message, setMessage] = useState<{ type: "ok" | "err"; text: string } | null>(
    null
  );

  const handleSaveCategory = async (cat: CategoryRow) => {
    setSavingId(cat.id);
    setMessage(null);
    try {
      const res = await fetch(`/api/admin/categories/${cat.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: cat.name,
          description: cat.description,
          sortOrder: cat.sortOrder,
          isVisible: cat.isVisible,
        }),
      });
      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        setMessage({ type: "err", text: data.error || "Failed to save category" });
        return;
      }
      setMessage({ type: "ok", text: `Updated category "${cat.name}".` });
      router.refresh();
    } catch (error) {
      setMessage({
        type: "err",
        text: error instanceof Error ? error.message : "Failed to save category",
      });
    } finally {
      setSavingId(null);
    }
  };

  return (
    <div className="space-y-4">
      {message && (
        <div
          role="status"
          className={`flex items-center gap-2 rounded-xl border px-4 py-3 text-xs font-semibold ${
            message.type === "ok"
              ? "border-emerald-200 bg-emerald-50 text-emerald-900"
              : "border-red-200 bg-red-50 text-red-900"
          }`}
        >
          {message.type === "ok" ? (
            <CheckCircle2 className="h-4 w-4 text-emerald-700" />
          ) : (
            <AlertCircle className="h-4 w-4 text-[#B91C1C]" />
          )}
          <span>{message.text}</span>
        </div>
      )}

      {cats.map((cat) => {
        const subs = subcategories.filter((s) => s.categoryId === cat.id);
        return (
          <div
            key={cat.id}
            className="rounded-xl border border-stone-200 bg-white p-5 space-y-3"
          >
            <div className="grid gap-3 sm:grid-cols-12 sm:items-end">
              <div className="sm:col-span-4">
                <label className="block text-xs font-semibold text-stone-700">
                  Category Name
                </label>
                <input
                  type="text"
                  value={cat.name}
                  onChange={(e) =>
                    setCats((prev) =>
                      prev.map((c) =>
                        c.id === cat.id ? { ...c, name: e.target.value } : c
                      )
                    )
                  }
                  className="mt-1 h-9 w-full rounded-lg border border-stone-300 px-3 text-sm font-semibold text-stone-900"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-stone-700">
                  Sort Order
                </label>
                <input
                  type="number"
                  value={cat.sortOrder}
                  onChange={(e) =>
                    setCats((prev) =>
                      prev.map((c) =>
                        c.id === cat.id
                          ? { ...c, sortOrder: Number(e.target.value) || 0 }
                          : c
                      )
                    )
                  }
                  className="mt-1 h-9 w-full rounded-lg border border-stone-300 px-3 text-sm"
                />
              </div>

              <div className="sm:col-span-3">
                <label className="inline-flex h-9 items-center gap-2 text-xs font-semibold text-stone-800">
                  <input
                    type="checkbox"
                    checked={cat.isVisible}
                    onChange={(e) =>
                      setCats((prev) =>
                        prev.map((c) =>
                          c.id === cat.id
                            ? { ...c, isVisible: e.target.checked }
                            : c
                        )
                      )
                    }
                    className="h-4 w-4 rounded border-stone-300 accent-[#B91C1C]"
                  />
                  <span>Visible in navigation</span>
                </label>
              </div>

              <div className="sm:col-span-3 sm:text-right">
                <button
                  type="button"
                  disabled={savingId === cat.id}
                  onClick={() => handleSaveCategory(cat)}
                  className="rounded-lg bg-stone-900 px-4 py-2 text-xs font-semibold text-white hover:bg-stone-800 disabled:opacity-50"
                >
                  {savingId === cat.id ? "Saving..." : "Save Category"}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700">
                Description
              </label>
              <textarea
                rows={2}
                value={cat.description || ""}
                onChange={(e) =>
                  setCats((prev) =>
                    prev.map((c) =>
                      c.id === cat.id ? { ...c, description: e.target.value } : c
                    )
                  )
                }
                className="mt-1 w-full rounded-lg border border-stone-300 p-2 text-xs text-stone-800"
              />
            </div>

            {subs.length > 0 && (
              <div className="border-t border-stone-100 pt-2">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-stone-500">
                  Subcategories ({subs.length})
                </p>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {subs.map((s) => (
                    <span
                      key={s.id}
                      className="rounded-full bg-stone-100 px-2.5 py-0.5 text-xs text-stone-700"
                    >
                      {s.name}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
