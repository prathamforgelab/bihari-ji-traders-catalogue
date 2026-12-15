"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, CheckCircle2, Plus } from "lucide-react";
import type { AdminBrandOption } from "@/lib/brand-queries";

export function BrandManager({ initialBrands }: { initialBrands: AdminBrandOption[] }) {
  const router = useRouter();
  const [brands, setBrands] = useState(initialBrands);
  const [name, setName] = useState("");
  const [summary, setSummary] = useState("");
  const [savingId, setSavingId] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [message, setMessage] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const save = async (brand: AdminBrandOption) => {
    setSavingId(brand.id);
    setMessage(null);
    try {
      const response = await fetch("/api/admin/brands/" + brand.id, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ summary: brand.summary, sortOrder: brand.sortOrder, isVisible: brand.isVisible }),
      });
      if (!response.ok) throw new Error("Could not save brand changes.");
      setMessage({ type: "ok", text: "Updated " + brand.name + "." });
      router.refresh();
    } catch (error) {
      setMessage({ type: "err", text: error instanceof Error ? error.message : "Could not save brand changes." });
    } finally {
      setSavingId(null);
    }
  };

  const create = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setCreating(true);
    setMessage(null);
    try {
      const response = await fetch("/api/admin/brands", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, summary }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error || "Could not create brand.");
      const createdName = name.trim();
      setName("");
      setSummary("");
      if (result.brand && typeof result.brand === "object") {
        setBrands((items) => [...items, { ...result.brand, productCount: 0 }]);
      }
      setMessage({ type: "ok", text: "Added " + createdName + " to the brand registry." });
      router.refresh();
    } catch (error) {
      setMessage({ type: "err", text: error instanceof Error ? error.message : "Could not create brand." });
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="space-y-5">
      {message && (
        <div role="status" className={"flex items-center gap-2 rounded-xl border px-4 py-3 text-xs font-semibold " + (message.type === "ok" ? "border-emerald-200 bg-emerald-50 text-emerald-900" : "border-red-200 bg-red-50 text-red-900")}>
          {message.type === "ok" ? <CheckCircle2 className="h-4 w-4 text-emerald-700" aria-hidden="true" /> : <AlertCircle className="h-4 w-4 text-red-700" aria-hidden="true" />}
          <span>{message.text}</span>
        </div>
      )}

      <form onSubmit={create} className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
        <div className="grid gap-4 sm:grid-cols-12 sm:items-end">
          <div className="sm:col-span-3">
            <label htmlFor="brand-name" className="block text-xs font-semibold text-stone-700">New brand name</label>
            <input id="brand-name" value={name} onChange={(event) => setName(event.target.value)} required minLength={2} maxLength={100} className="mt-1 h-10 w-full rounded-lg border border-stone-300 px-3 text-sm text-stone-900" />
          </div>
          <div className="sm:col-span-7">
            <label htmlFor="brand-summary" className="block text-xs font-semibold text-stone-700">Public description</label>
            <input id="brand-summary" value={summary} onChange={(event) => setSummary(event.target.value)} maxLength={600} className="mt-1 h-10 w-full rounded-lg border border-stone-300 px-3 text-sm text-stone-900" />
          </div>
          <div className="sm:col-span-2">
            <button type="submit" disabled={creating} className="inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-lg bg-stone-900 px-4 text-xs font-semibold text-white hover:bg-stone-800 disabled:opacity-50">
              <Plus className="h-4 w-4" aria-hidden="true" />{creating ? "Adding..." : "Add brand"}
            </button>
          </div>
        </div>
        <p className="mt-3 text-xs text-stone-500">A brand name and URL are fixed when created so existing product brand text and links stay consistent. Descriptions, order, and storefront visibility can be changed below.</p>
      </form>

      <div className="space-y-3">
        {brands.map((brand) => (
          <section key={brand.id} className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
            <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="text-base font-semibold text-stone-900">{brand.name}</h2>
                <p className="mt-1 font-mono text-[11px] text-stone-500">/{brand.slug} · {brand.productCount} products</p>
              </div>
              <label className="inline-flex min-h-9 items-center gap-2 text-xs font-semibold text-stone-800">
                <input type="checkbox" checked={brand.isVisible} onChange={(event) => setBrands((items) => items.map((item) => item.id === brand.id ? { ...item, isVisible: event.target.checked } : item))} className="h-4 w-4 accent-[#B91C1C]" />
                Visible in catalogue
              </label>
            </div>
            <div className="grid gap-3 sm:grid-cols-12 sm:items-end">
              <div className="sm:col-span-9">
                <label htmlFor={"brand-summary-" + brand.id} className="block text-xs font-semibold text-stone-700">Description</label>
                <textarea id={"brand-summary-" + brand.id} value={brand.summary} onChange={(event) => setBrands((items) => items.map((item) => item.id === brand.id ? { ...item, summary: event.target.value } : item))} rows={2} maxLength={600} className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2 text-sm text-stone-900" />
              </div>
              <div className="sm:col-span-1">
                <label htmlFor={"brand-order-" + brand.id} className="block text-xs font-semibold text-stone-700">Order</label>
                <input id={"brand-order-" + brand.id} type="number" min={0} max={999} value={brand.sortOrder} onChange={(event) => setBrands((items) => items.map((item) => item.id === brand.id ? { ...item, sortOrder: Number(event.target.value) || 0 } : item))} className="mt-1 h-10 w-full rounded-lg border border-stone-300 px-3 text-sm" />
              </div>
              <div className="sm:col-span-2">
                <button type="button" disabled={savingId === brand.id} onClick={() => save(brand)} className="min-h-10 w-full rounded-lg bg-stone-900 px-4 text-xs font-semibold text-white hover:bg-stone-800 disabled:opacity-50">
                  {savingId === brand.id ? "Saving..." : "Save changes"}
                </button>
              </div>
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
