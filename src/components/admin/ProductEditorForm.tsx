"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  AlertCircle,
  ArrowUp,
  ArrowDown,
  Trash2,
  Upload,
  Plus,
  Eye,
  EyeOff,
} from "lucide-react";
import type {
  ProductRow,
  ProductSpecRow,
  ProductImageRow,
  ProductManualRow,
  BrandRow,
  CategoryRow,
  SubcategoryRow,
} from "@/db";

interface SpecInput {
  label: string;
  value: string;
  unit: string;
  sourceUrl: string;
  entryOrigin: "official_source" | "owner_entered";
}

export function ProductEditorForm({
  mode,
  initialProduct,
  initialSpecs = [],
  initialImages = [],
  initialManuals = [],
  categories,
  subcategories,
  brandOptions,
}: {
  mode: "create" | "edit";
  initialProduct?: ProductRow;
  initialSpecs?: ProductSpecRow[];
  initialImages?: ProductImageRow[];
  initialManuals?: ProductManualRow[];
  categories: CategoryRow[];
  subcategories: SubcategoryRow[];
  brandOptions: BrandRow[];
}) {
  const router = useRouter();
  const [form, setForm] = useState({
    displayName: initialProduct?.displayName || "",
    sourceName: initialProduct?.sourceName || "",
    brand: initialProduct?.brand || "Hawkins",
    modelCode: initialProduct?.modelCode || "",
    categoryId: initialProduct?.categoryId || categories[0]?.id || "cat-pressure-cookers",
    subcategoryId: initialProduct?.subcategoryId || "",
    productType: initialProduct?.productType || "",
    capacityValue:
      initialProduct?.capacityValue != null ? String(initialProduct.capacityValue) : "",
    capacityUnit: initialProduct?.capacityUnit || "",
    diameterCm:
      initialProduct?.diameterCm != null ? String(initialProduct.diameterCm) : "",
    baseDiameterMm:
      initialProduct?.baseDiameterMm != null ? String(initialProduct.baseDiameterMm) : "",
    baseThicknessMm:
      initialProduct?.baseThicknessMm != null ? String(initialProduct.baseThicknessMm) : "",
    material: initialProduct?.material || "",
    finish: initialProduct?.finish || "",
    colour: initialProduct?.colour || "",
    inductionCompatible: (initialProduct?.inductionCompatible || "unknown") as
      | "true"
      | "false"
      | "unknown",
    powerWatts:
      initialProduct?.powerWatts != null ? String(initialProduct.powerWatts) : "",
    burnerCount:
      initialProduct?.burnerCount != null ? String(initialProduct.burnerCount) : "",
    packedWeight: initialProduct?.packedWeight || "",
    cartonDimensions: initialProduct?.cartonDimensions || "",
    productDimensions: initialProduct?.productDimensions || "",
    cookingCapacityGuidance: initialProduct?.cookingCapacityGuidance || "",
    suitableUsage: initialProduct?.suitableUsage || "",
    buyingGuidance: initialProduct?.buyingGuidance || "",
    mrpInr:
      initialProduct?.mrpPaise != null ? String(initialProduct.mrpPaise / 100) : "",
    mrpStatus: (initialProduct?.mrpStatus || "pending") as
      | "verified"
      | "pending"
      | "unpublished",
    mrpSourceUrl: initialProduct?.mrpSourceUrl || "",
    mrpVerifiedAt:
      initialProduct?.mrpVerifiedAt?.slice(0, 10) ||
      new Date().toISOString().slice(0, 10),
    confirmOfficialMrp: initialProduct?.mrpStatus === "verified",
    visibility: (initialProduct?.visibility || "draft") as
      | "draft"
      | "published"
      | "hidden",
    isFeatured: initialProduct?.isFeatured || false,
    warrantyDuration: initialProduct?.warrantyDuration || "",
    warrantyText: initialProduct?.warrantyText || "",
    warrantySourceUrl: initialProduct?.warrantySourceUrl || "",
    needsReviewReason: initialProduct?.needsReviewReason || "",
  });

  const [specs, setSpecs] = useState<SpecInput[]>(
    initialSpecs.map((s) => ({
      label: s.label,
      value: s.value,
      unit: s.unit || "",
      sourceUrl: s.sourceUrl || "",
      entryOrigin: (s.entryOrigin === "owner_entered"
        ? "owner_entered"
        : "official_source"),
    }))
  );

  const [images, setImages] = useState<ProductImageRow[]>(initialImages);
  const [removedImageIds, setRemovedImageIds] = useState<string[]>([]);

  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [uploadRole, setUploadRole] = useState<
    "primary" | "alternate" | "detail" | "packaging" | "scale"
  >("alternate");
  const [uploadSourceUrl, setUploadSourceUrl] = useState("");
  const [uploadRightsBasis, setUploadRightsBasis] = useState(
    "Owner-authorized exact-model product photography"
  );
  const [uploadExactMatch, setUploadExactMatch] = useState(false);
  const [uploading, setUploading] = useState(false);

  const [saving, setSaving] = useState(false);
  const [confirmDeleteChecked, setConfirmDeleteChecked] = useState(false);
  const [message, setMessage] = useState<{ type: "ok" | "err"; text: string } | null>(
    null
  );

  const filteredSubs = subcategories.filter(
    (s) => s.categoryId === form.categoryId
  );

  const numOrNull = (val: string) => {
    const t = val.trim();
    if (!t) return null;
    const n = Number(t);
    return Number.isFinite(n) ? n : null;
  };

  const intOrNull = (val: string) => {
    const n = numOrNull(val);
    return n != null ? Math.round(n) : null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage(null);

    const payload = {
      displayName: form.displayName.trim(),
      sourceName: form.sourceName.trim() || undefined,
      brand: form.brand,
      modelCode: form.modelCode.trim(),
      categoryId: form.categoryId,
      subcategoryId: form.subcategoryId || null,
      productType: form.productType.trim() || null,
      capacityValue: numOrNull(form.capacityValue),
      capacityUnit: form.capacityUnit.trim() || null,
      diameterCm: numOrNull(form.diameterCm),
      baseDiameterMm: numOrNull(form.baseDiameterMm),
      baseThicknessMm: numOrNull(form.baseThicknessMm),
      material: form.material.trim() || null,
      finish: form.finish.trim() || null,
      colour: form.colour.trim() || null,
      inductionCompatible: form.inductionCompatible,
      powerWatts: intOrNull(form.powerWatts),
      burnerCount: intOrNull(form.burnerCount),
      packedWeight: form.packedWeight.trim() || null,
      cartonDimensions: form.cartonDimensions.trim() || null,
      productDimensions: form.productDimensions.trim() || null,
      cookingCapacityGuidance: form.cookingCapacityGuidance.trim() || null,
      suitableUsage: form.suitableUsage.trim() || null,
      buyingGuidance: form.buyingGuidance.trim() || null,
      mrpInr: numOrNull(form.mrpInr),
      mrpStatus: form.mrpStatus,
      mrpSourceUrl: form.mrpSourceUrl.trim() || null,
      mrpVerifiedAt: form.mrpVerifiedAt ? `${form.mrpVerifiedAt}T00:00:00Z` : null,
      confirmOfficialMrp: form.confirmOfficialMrp,
      visibility: form.visibility,
      isFeatured: form.isFeatured,
      warrantyDuration: form.warrantyDuration.trim() || null,
      warrantyText: form.warrantyText.trim() || null,
      warrantySourceUrl: form.warrantySourceUrl.trim() || null,
      needsReviewReason: form.needsReviewReason.trim() || null,
      specs: specs
        .filter((s) => s.label.trim() && s.value.trim())
        .map((s) => ({
          label: s.label.trim(),
          value: s.value.trim(),
          unit: s.unit.trim() || null,
          sourceUrl: s.sourceUrl.trim() || null,
          entryOrigin: s.entryOrigin,
        })),
      ...(mode === "edit"
        ? {
            imagesOrder: images.map((img, idx) => ({
              id: img.id,
              sortOrder: idx,
              role: img.role as "primary" | "alternate" | "detail" | "packaging" | "scale",
            })),
            removeImageIds: removedImageIds,
          }
        : {}),
    };

    try {
      const url =
        mode === "create"
          ? "/api/admin/products"
          : `/api/admin/products/${initialProduct!.id}`;
      const method = mode === "create" ? "POST" : "PATCH";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json().catch(() => ({}))) as {
        error?: string;
        id?: string;
        ok?: boolean;
      };

      if (!res.ok) {
        setMessage({ type: "err", text: data.error || "Failed to save product" });
        return;
      }

      if (mode === "create" && data.id) {
        router.push(`/admin/products/${data.id}`);
        router.refresh();
        return;
      }

      setRemovedImageIds([]);
      setMessage({ type: "ok", text: "Product saved and audit log updated." });
      router.refresh();
    } catch (error) {
      setMessage({
        type: "err",
        text: error instanceof Error ? error.message : "Failed to save product",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleUploadImage = async () => {
    if (!initialProduct?.id || !uploadFile) return;
    if (!uploadExactMatch) {
      setMessage({
        type: "err",
        text: "Confirm exact model/variant match before uploading.",
      });
      return;
    }
    setUploading(true);
    setMessage(null);
    try {
      const fd = new FormData();
      fd.append("file", uploadFile);
      fd.append("purpose", "product");
      fd.append("productId", initialProduct.id);
      fd.append("role", uploadRole);
      fd.append("sourceUrl", uploadSourceUrl);
      fd.append("rightsBasis", uploadRightsBasis);
      fd.append("exactModelMatch", String(uploadExactMatch));

      const res = await fetch("/api/admin/uploads", {
        method: "POST",
        body: fd,
      });
      const data = (await res.json().catch(() => ({}))) as {
        error?: string;
        image?: ProductImageRow;
      };
      if (!res.ok || !data.image) {
        setMessage({ type: "err", text: data.error || "Image upload failed" });
        return;
      }

      setImages((prev) => [
        ...prev,
        {
          ...data.image!,
          productId: initialProduct.id,
          alt: `${form.displayName} (${form.modelCode}) — ${uploadRole} view`,
          exactModelMatch: true,
          verifiedAt: new Date().toISOString(),
          sortOrder: prev.length,
        },
      ]);
      setUploadFile(null);
      setUploadExactMatch(false);
      setMessage({ type: "ok", text: "Verified image uploaded." });
      router.refresh();
    } catch (error) {
      setMessage({
        type: "err",
        text: error instanceof Error ? error.message : "Image upload failed",
      });
    } finally {
      setUploading(false);
    }
  };

  const handleSoftHide = async () => {
    if (!initialProduct) return;
    setSaving(true);
    setMessage(null);
    try {
      const res = await fetch(`/api/admin/products/${initialProduct.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ visibility: "hidden" }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setMessage({ type: "err", text: data.error || "Failed to hide product" });
        return;
      }
      setForm((prev) => ({ ...prev, visibility: "hidden" }));
      setMessage({ type: "ok", text: "Product archived / hidden from public view." });
      router.refresh();
    } catch (error) {
      setMessage({
        type: "err",
        text: error instanceof Error ? error.message : "Failed to hide product",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmedDelete = async () => {
    if (!initialProduct || !confirmDeleteChecked) return;
    setSaving(true);
    setMessage(null);
    try {
      const res = await fetch(`/api/admin/products/${initialProduct.id}`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ confirmDelete: true }),
      });
      if (!res.ok) {
        const d = (await res.json().catch(() => ({}))) as { error?: string };
        setMessage({ type: "err", text: d.error || "Delete failed" });
        return;
      }
      router.push("/admin/products");
      router.refresh();
    } catch (error) {
      setMessage({
        type: "err",
        text: error instanceof Error ? error.message : "Delete failed",
      });
    } finally {
      setSaving(false);
    }
  };

  const moveImage = (idx: number, dir: -1 | 1) => {
    const next = [...images];
    const target = idx + dir;
    if (target < 0 || target >= next.length) return;
    [next[idx], next[target]] = [next[target], next[idx]];
    setImages(next);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {message && (
        <div
          role="alert"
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

      {initialProduct?.needsReviewReason && (
        <div className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs text-amber-950">
          <strong>Review Note:</strong> {initialProduct.needsReviewReason}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-stone-200 bg-white px-5 py-3.5">
        <div className="flex items-center gap-3">
          {mode === "edit" && initialProduct && (
            <Link
              href={`/admin/preview/${initialProduct.slug}`}
              target="_blank"
              className="inline-flex items-center gap-1.5 rounded-lg border border-stone-300 px-3 py-1.5 text-xs font-semibold text-stone-800 hover:bg-stone-50"
            >
              <Eye className="h-3.5 w-3.5" />
              <span>Preview Product Page</span>
            </Link>
          )}
          {mode === "edit" && form.visibility !== "hidden" && (
            <button
              type="button"
              onClick={handleSoftHide}
              className="inline-flex items-center gap-1.5 rounded-lg border border-stone-300 px-3 py-1.5 text-xs font-semibold text-stone-700 hover:bg-stone-50"
            >
              <EyeOff className="h-3.5 w-3.5" />
              <span>Soft-Hide</span>
            </button>
          )}
        </div>

        <button
          type="submit"
          disabled={saving}
          className="rounded-lg bg-[#B91C1C] px-5 py-2 text-xs font-semibold text-white hover:bg-[#991B1B] disabled:opacity-50"
        >
          {saving
            ? "Saving..."
            : mode === "create"
              ? "Create Product Record"
              : "Save Changes"}
        </button>
      </div>

      {/* 1. Core Identity & Visibility */}
      <section className="rounded-xl border border-stone-200 bg-white p-6 space-y-4">
        <h2 className="font-display text-lg font-bold text-stone-900">
          Product Identity &amp; Classification
        </h2>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-stone-700">
              Customer Display Name *
            </label>
            <input
              type="text"
              required
              value={form.displayName}
              onChange={(e) => setForm({ ...form, displayName: e.target.value })}
              className="mt-1 h-10 w-full rounded-lg border border-stone-300 px-3 text-sm text-stone-900"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-700">
              Official Model Code *
            </label>
            <input
              type="text"
              required
              value={form.modelCode}
              onChange={(e) => setForm({ ...form, modelCode: e.target.value })}
              className="mt-1 h-10 w-full rounded-lg border border-stone-300 px-3 font-mono text-sm font-bold text-stone-900"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-700">
              Brand *
            </label>
            <select
              value={form.brand}
              onChange={(e) =>
                setForm({
                  ...form,
                  brand: e.target.value as typeof form.brand,
                })
              }
              className="mt-1 h-10 w-full rounded-lg border border-stone-300 px-3 text-sm text-stone-900"
            >
              {brandOptions.map((brand) => (
                <option key={brand.id} value={brand.name}>
                  {brand.name}{brand.isVisible ? "" : " (hidden)"}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-700">
              Category *
            </label>
            <select
              value={form.categoryId}
              onChange={(e) =>
                setForm({ ...form, categoryId: e.target.value, subcategoryId: "" })
              }
              className="mt-1 h-10 w-full rounded-lg border border-stone-300 px-3 text-sm text-stone-900"
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-700">
              Subcategory / Series
            </label>
            <select
              value={form.subcategoryId}
              onChange={(e) =>
                setForm({ ...form, subcategoryId: e.target.value })
              }
              className="mt-1 h-10 w-full rounded-lg border border-stone-300 px-3 text-sm text-stone-900"
            >
              <option value="">None</option>
              {filteredSubs.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-700">
              Visibility *
            </label>
            <select
              value={form.visibility}
              onChange={(e) =>
                setForm({
                  ...form,
                  visibility: e.target.value as typeof form.visibility,
                })
              }
              className="mt-1 h-10 w-full rounded-lg border border-stone-300 px-3 text-sm text-stone-900"
            >
              <option value="draft">Draft (admin only)</option>
              <option value="published">Published (public)</option>
              <option value="hidden">Hidden (soft-archived)</option>
            </select>
          </div>

          <div className="flex items-center gap-2 pt-6">
            <input
              id="is-featured"
              type="checkbox"
              checked={form.isFeatured}
              onChange={(e) =>
                setForm({ ...form, isFeatured: e.target.checked })
              }
              className="h-4 w-4 rounded border-stone-300 accent-[#B91C1C]"
            />
            <label htmlFor="is-featured" className="text-xs font-semibold text-stone-800">
              Feature on homepage
            </label>
          </div>
        </div>
      </section>

      {/* 2. Official MRP Verification */}
      <section className="rounded-xl border border-stone-200 bg-white p-6 space-y-4">
        <h2 className="font-display text-lg font-bold text-stone-900">
          Official MRP &amp; Provenance (No Discounts or Selling Prices)
        </h2>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label className="block text-xs font-semibold text-stone-700">
              Official MRP (INR ₹)
            </label>
            <input
              type="number"
              step="0.01"
              min="0"
              value={form.mrpInr}
              onChange={(e) => setForm({ ...form, mrpInr: e.target.value })}
              className="mt-1 h-10 w-full rounded-lg border border-stone-300 px-3 font-mono text-sm text-stone-900"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-700">
              MRP Status
            </label>
            <select
              value={form.mrpStatus}
              onChange={(e) =>
                setForm({
                  ...form,
                  mrpStatus: e.target.value as typeof form.mrpStatus,
                })
              }
              className="mt-1 h-10 w-full rounded-lg border border-stone-300 px-3 text-sm text-stone-900"
            >
              <option value="verified">Verified (displayed publicly)</option>
              <option value="pending">Pending review (hidden publicly)</option>
              <option value="unpublished">Unpublished (hidden publicly)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-700">
              MRP Verified Date
            </label>
            <input
              type="date"
              value={form.mrpVerifiedAt}
              onChange={(e) =>
                setForm({ ...form, mrpVerifiedAt: e.target.value })
              }
              className="mt-1 h-10 w-full rounded-lg border border-stone-300 px-3 text-sm text-stone-900"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-700">
              Official MRP Source URL
            </label>
            <input
              type="url"
              value={form.mrpSourceUrl}
              onChange={(e) =>
                setForm({ ...form, mrpSourceUrl: e.target.value })
              }
              placeholder="https://www.hawkinscookers.com/..."
              className="mt-1 h-10 w-full rounded-lg border border-stone-300 px-3 text-xs text-stone-900"
            />
          </div>
        </div>

        <label className="inline-flex items-center gap-2 rounded-lg bg-stone-50 px-3 py-2 text-xs font-semibold text-stone-800">
          <input
            type="checkbox"
            checked={form.confirmOfficialMrp}
            onChange={(e) =>
              setForm({ ...form, confirmOfficialMrp: e.target.checked })
            }
            className="h-4 w-4 rounded border-stone-300 accent-[#B91C1C]"
          />
          <span>
            I confirm this amount is the official manufacturer Maximum Retail Price (MRP), not a discounted or selling price.
          </span>
        </label>
      </section>

      {/* 3. Core Attributes & Specifications */}
      <section className="rounded-xl border border-stone-200 bg-white p-6 space-y-4">
        <h2 className="font-display text-lg font-bold text-stone-900">
          Verified Technical Attributes
        </h2>

        <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-4">
          <div>
            <label className="block text-xs font-semibold text-stone-700">
              Product Type
            </label>
            <input
              type="text"
              value={form.productType}
              onChange={(e) => setForm({ ...form, productType: e.target.value })}
              className="mt-1 h-10 w-full rounded-lg border border-stone-300 px-3 text-xs text-stone-900"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-stone-700">
              Capacity Value
            </label>
            <input
              type="number"
              step="any"
              value={form.capacityValue}
              onChange={(e) =>
                setForm({ ...form, capacityValue: e.target.value })
              }
              className="mt-1 h-10 w-full rounded-lg border border-stone-300 px-3 text-xs text-stone-900"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-stone-700">
              Capacity Unit
            </label>
            <input
              type="text"
              value={form.capacityUnit}
              onChange={(e) =>
                setForm({ ...form, capacityUnit: e.target.value })
              }
              placeholder="Litre / Cup / ml"
              className="mt-1 h-10 w-full rounded-lg border border-stone-300 px-3 text-xs text-stone-900"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-stone-700">
              Diameter (cm)
            </label>
            <input
              type="number"
              step="any"
              value={form.diameterCm}
              onChange={(e) => setForm({ ...form, diameterCm: e.target.value })}
              className="mt-1 h-10 w-full rounded-lg border border-stone-300 px-3 text-xs text-stone-900"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-stone-700">
              Base Flat Diameter (mm)
            </label>
            <input
              type="number"
              step="any"
              value={form.baseDiameterMm}
              onChange={(e) =>
                setForm({ ...form, baseDiameterMm: e.target.value })
              }
              className="mt-1 h-10 w-full rounded-lg border border-stone-300 px-3 text-xs text-stone-900"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-stone-700">
              Thickness (mm)
            </label>
            <input
              type="number"
              step="any"
              value={form.baseThicknessMm}
              onChange={(e) =>
                setForm({ ...form, baseThicknessMm: e.target.value })
              }
              className="mt-1 h-10 w-full rounded-lg border border-stone-300 px-3 text-xs text-stone-900"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-stone-700">
              Material
            </label>
            <input
              type="text"
              value={form.material}
              onChange={(e) => setForm({ ...form, material: e.target.value })}
              className="mt-1 h-10 w-full rounded-lg border border-stone-300 px-3 text-xs text-stone-900"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-stone-700">
              Finish / Coating
            </label>
            <input
              type="text"
              value={form.finish}
              onChange={(e) => setForm({ ...form, finish: e.target.value })}
              className="mt-1 h-10 w-full rounded-lg border border-stone-300 px-3 text-xs text-stone-900"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-stone-700">
              Colour
            </label>
            <input
              type="text"
              value={form.colour}
              onChange={(e) => setForm({ ...form, colour: e.target.value })}
              className="mt-1 h-10 w-full rounded-lg border border-stone-300 px-3 text-xs text-stone-900"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-stone-700">
              Induction Compatible
            </label>
            <select
              value={form.inductionCompatible}
              onChange={(e) =>
                setForm({
                  ...form,
                  inductionCompatible: e.target.value as typeof form.inductionCompatible,
                })
              }
              className="mt-1 h-10 w-full rounded-lg border border-stone-300 px-3 text-xs text-stone-900"
            >
              <option value="unknown">Unknown</option>
              <option value="true">Yes (Induction Compatible)</option>
              <option value="false">No</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-stone-700">
              Power (Watts)
            </label>
            <input
              type="number"
              value={form.powerWatts}
              onChange={(e) => setForm({ ...form, powerWatts: e.target.value })}
              className="mt-1 h-10 w-full rounded-lg border border-stone-300 px-3 text-xs text-stone-900"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-stone-700">
              Weight in Carton
            </label>
            <input
              type="text"
              value={form.packedWeight}
              onChange={(e) =>
                setForm({ ...form, packedWeight: e.target.value })
              }
              className="mt-1 h-10 w-full rounded-lg border border-stone-300 px-3 text-xs text-stone-900"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-stone-700">
              Product Dimensions
            </label>
            <input
              type="text"
              value={form.productDimensions}
              onChange={(e) =>
                setForm({ ...form, productDimensions: e.target.value })
              }
              className="mt-1 h-10 w-full rounded-lg border border-stone-300 px-3 text-xs text-stone-900"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-stone-700">
              Carton Dimensions
            </label>
            <input
              type="text"
              value={form.cartonDimensions}
              onChange={(e) =>
                setForm({ ...form, cartonDimensions: e.target.value })
              }
              className="mt-1 h-10 w-full rounded-lg border border-stone-300 px-3 text-xs text-stone-900"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-stone-700">
              Ideal Family Size (when officially supported)
            </label>
            <input
              type="text"
              value={form.cookingCapacityGuidance}
              onChange={(e) =>
                setForm({ ...form, cookingCapacityGuidance: e.target.value })
              }
              className="mt-1 h-10 w-full rounded-lg border border-stone-300 px-3 text-xs text-stone-900"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-stone-700">
              Suitable Usage / Heat Sources
            </label>
            <input
              type="text"
              value={form.suitableUsage}
              onChange={(e) =>
                setForm({ ...form, suitableUsage: e.target.value })
              }
              className="mt-1 h-10 w-full rounded-lg border border-stone-300 px-3 text-xs text-stone-900"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-stone-700">
            Editorial Buying Guidance
          </label>
          <textarea
            rows={2}
            value={form.buyingGuidance}
            onChange={(e) =>
              setForm({ ...form, buyingGuidance: e.target.value })
            }
            className="mt-1 w-full rounded-lg border border-stone-300 p-2.5 text-xs text-stone-900"
          />
        </div>

        <div className="border-t border-stone-200 pt-4">
          <div className="mb-2 flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase tracking-wider text-stone-700">
              Detailed Specification Rows ({specs.length})
            </h3>
            <button
              type="button"
              onClick={() =>
                setSpecs((prev) => [
                  ...prev,
                  {
                    label: "",
                    value: "",
                    unit: "",
                    sourceUrl: "",
                    entryOrigin: "owner_entered",
                  },
                ])
              }
              className="inline-flex items-center gap-1 rounded border border-stone-300 px-2.5 py-1 text-xs font-semibold text-stone-700 hover:bg-stone-50"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add Spec Row</span>
            </button>
          </div>
          <div className="space-y-2">
            {specs.map((s, idx) => (
              <div key={idx} className="grid gap-2 sm:grid-cols-12">
                <input
                  type="text"
                  placeholder="Label"
                  value={s.label}
                  onChange={(e) => {
                    const next = [...specs];
                    next[idx] = { ...s, label: e.target.value };
                    setSpecs(next);
                  }}
                  className="h-9 rounded border border-stone-300 px-2.5 text-xs sm:col-span-4"
                />
                <input
                  type="text"
                  placeholder="Value"
                  value={s.value}
                  onChange={(e) => {
                    const next = [...specs];
                    next[idx] = { ...s, value: e.target.value };
                    setSpecs(next);
                  }}
                  className="h-9 rounded border border-stone-300 px-2.5 text-xs sm:col-span-4"
                />
                <input
                  type="text"
                  placeholder="Source URL (optional)"
                  value={s.sourceUrl}
                  onChange={(e) => {
                    const next = [...specs];
                    next[idx] = { ...s, sourceUrl: e.target.value };
                    setSpecs(next);
                  }}
                  className="h-9 rounded border border-stone-300 px-2.5 text-xs sm:col-span-3"
                />
                <button
                  type="button"
                  onClick={() => setSpecs(specs.filter((_, i) => i !== idx))}
                  className="inline-flex h-9 items-center justify-center rounded border border-stone-200 text-stone-500 hover:bg-red-50 hover:text-[#B91C1C] sm:col-span-1"
                  aria-label="Remove spec row"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Images Manager (Edit mode) */}
      {mode === "edit" && initialProduct && (
        <section className="rounded-xl border border-stone-200 bg-white p-6 space-y-4">
          <h2 className="font-display text-lg font-bold text-stone-900">
            Verified Product Images ({images.length})
          </h2>

          {images.length > 0 && (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {images.map((img, idx) => (
                <div
                  key={img.id}
                  className="flex flex-col justify-between rounded-xl border border-stone-200 p-3 text-xs"
                >
                  <div className="flex items-start gap-3">
                    <div className="relative h-20 w-20 shrink-0 rounded-lg border border-stone-100 bg-white">
                      <Image
                        src={img.url}
                        alt={img.alt}
                        fill
                        sizes="80px"
                        className="object-contain p-1"
                      />
                    </div>
                    <div className="min-w-0 flex-1 space-y-1">
                      <span className="inline-block rounded bg-stone-100 px-1.5 py-0.5 font-mono text-[10px] font-bold uppercase text-stone-700">
                        #{idx + 1} • {img.role}
                      </span>
                      <p className="line-clamp-2 text-[11px] text-stone-600">
                        Rights: {img.rightsBasis}
                      </p>
                      {img.sourceUrl && (
                        <p className="truncate text-[10px] text-stone-400">
                          {img.sourceUrl}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="mt-2.5 flex items-center justify-between border-t border-stone-100 pt-2">
                    <div className="flex gap-1">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => moveImage(idx, -1)}
                        className="rounded border border-stone-200 p-1 disabled:opacity-40"
                        aria-label="Move image up"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === images.length - 1}
                        onClick={() => moveImage(idx, 1)}
                        className="rounded border border-stone-200 p-1 disabled:opacity-40"
                        aria-label="Move image down"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setRemovedImageIds((prev) => [...prev, img.id]);
                        setImages((prev) => prev.filter((x) => x.id !== img.id));
                      }}
                      className="text-xs font-semibold text-[#B91C1C] hover:underline"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="rounded-xl border border-stone-200 bg-stone-50 p-4 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-stone-700">
              Upload Exact-Model Image
            </h3>
            <div className="grid gap-3 sm:grid-cols-3">
              <input
                type="file"
                accept="image/webp,image/png,image/jpeg,image/avif"
                onChange={(e) => setUploadFile(e.target.files?.[0] || null)}
                className="text-xs text-stone-700"
              />
              <select
                value={uploadRole}
                onChange={(e) =>
                  setUploadRole(e.target.value as typeof uploadRole)
                }
                className="h-9 rounded-lg border border-stone-300 bg-white px-2.5 text-xs"
              >
                <option value="primary">Primary View</option>
                <option value="alternate">Alternate Angle</option>
                <option value="detail">Detail / Feature</option>
                <option value="packaging">Packaging / Box</option>
                <option value="scale">Scale / Accessory</option>
              </select>
              <input
                type="url"
                placeholder="Original source URL (optional)"
                value={uploadSourceUrl}
                onChange={(e) => setUploadSourceUrl(e.target.value)}
                className="h-9 rounded-lg border border-stone-300 bg-white px-2.5 text-xs"
              />
            </div>

            <input
              type="text"
              placeholder="Rights basis / authorization note *"
              value={uploadRightsBasis}
              onChange={(e) => setUploadRightsBasis(e.target.value)}
              className="h-9 w-full rounded-lg border border-stone-300 bg-white px-3 text-xs"
            />

            <div className="flex flex-wrap items-center justify-between gap-3">
              <label className="inline-flex items-center gap-2 text-xs font-semibold text-stone-800">
                <input
                  type="checkbox"
                  checked={uploadExactMatch}
                  onChange={(e) => setUploadExactMatch(e.target.checked)}
                  className="h-4 w-4 rounded border-stone-300 accent-[#B91C1C]"
                />
                <span>
                  I confirm this photo matches exact model {form.modelCode} (capacity, finish &amp; lid).
                </span>
              </label>

              <button
                type="button"
                disabled={!uploadFile || uploading}
                onClick={handleUploadImage}
                className="inline-flex items-center gap-1.5 rounded-lg bg-stone-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-stone-800 disabled:opacity-50"
              >
                <Upload className="h-3.5 w-3.5" />
                <span>{uploading ? "Uploading..." : "Upload Image"}</span>
              </button>
            </div>
          </div>
        </section>
      )}

      {/* 5. Warranty, Manuals & Review Notes */}
      <section className="rounded-xl border border-stone-200 bg-white p-6 space-y-4">
        <h2 className="font-display text-lg font-bold text-stone-900">
          Guarantee, Manuals &amp; Review Notes
        </h2>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold text-stone-700">
              Guarantee Duration
            </label>
            <input
              type="text"
              value={form.warrantyDuration}
              onChange={(e) =>
                setForm({ ...form, warrantyDuration: e.target.value })
              }
              className="mt-1 h-10 w-full rounded-lg border border-stone-300 px-3 text-xs text-stone-900"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-stone-700">
              Guarantee Source URL
            </label>
            <input
              type="url"
              value={form.warrantySourceUrl}
              onChange={(e) =>
                setForm({ ...form, warrantySourceUrl: e.target.value })
              }
              className="mt-1 h-10 w-full rounded-lg border border-stone-300 px-3 text-xs text-stone-900"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-stone-700">
              Guarantee Text
            </label>
            <textarea
              rows={2}
              value={form.warrantyText}
              onChange={(e) =>
                setForm({ ...form, warrantyText: e.target.value })
              }
              className="mt-1 w-full rounded-lg border border-stone-300 p-2.5 text-xs text-stone-900"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-stone-700">
              Admin Review Flag Reason (clear when resolved)
            </label>
            <input
              type="text"
              value={form.needsReviewReason}
              onChange={(e) =>
                setForm({ ...form, needsReviewReason: e.target.value })
              }
              className="mt-1 h-10 w-full rounded-lg border border-stone-300 px-3 text-xs text-stone-900"
            />
          </div>
        </div>

        {initialManuals.length > 0 && (
          <div className="border-t border-stone-200 pt-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-stone-700">
              Linked Official Manuals ({initialManuals.length})
            </h3>
            <ul className="mt-2 space-y-1 text-xs">
              {initialManuals.map((m) => (
                <li key={m.id}>
                  <a
                    href={m.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-medium text-[#B91C1C] hover:underline"
                  >
                    {m.title}
                    {m.isSupplementaryNote ? " [Supplementary Note]" : ""}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>

      {mode === "edit" && initialProduct && (
        <section className="rounded-xl border border-red-200 bg-red-50/40 p-5">
          <h2 className="text-xs font-bold uppercase tracking-wider text-red-900">
            Delete Record (Permanent)
          </h2>
          <p className="mt-1 text-xs text-stone-600">
            Prefer using Soft-Hide above to archive without losing history. Deleting removes the record permanently.
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-4">
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-stone-800">
              <input
                type="checkbox"
                checked={confirmDeleteChecked}
                onChange={(e) => setConfirmDeleteChecked(e.target.checked)}
                className="h-4 w-4 rounded border-stone-300 accent-[#B91C1C]"
              />
              <span>Confirm permanent deletion of {form.modelCode}</span>
            </label>
            <button
              type="button"
              disabled={!confirmDeleteChecked || saving}
              onClick={handleConfirmedDelete}
              className="rounded-lg bg-red-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-red-800 disabled:opacity-40"
            >
              Delete Product
            </button>
          </div>
        </section>
      )}
    </form>
  );
}
