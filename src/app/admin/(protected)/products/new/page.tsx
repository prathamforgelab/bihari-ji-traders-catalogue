import type { Metadata } from "next";
import Link from "next/link";
import { getAdminTaxonomyOptions } from "@/lib/admin-queries";
import { getAdminBrandOptions } from "@/lib/brand-queries";
import { ProductEditorForm } from "@/components/admin/ProductEditorForm";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Add New Product — Bihari Ji Traders Admin",
  robots: { index: false, follow: false },
};

export default async function NewAdminProductPage() {
  const [taxonomy, brandOptions] = await Promise.all([
    getAdminTaxonomyOptions(),
    getAdminBrandOptions(),
  ]);

  return (
    <div className="mx-auto max-w-5xl space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-stone-900">
            Create New Product Record
          </h1>
          <p className="text-xs text-stone-600">
            Each unique model code and variant keeps its own record and verification provenance.
          </p>
        </div>
        <Link
          href="/admin/products"
          className="text-xs font-semibold text-stone-600 hover:text-[#B91C1C]"
        >
          ← Back to Products
        </Link>
      </div>

      <ProductEditorForm
        mode="create"
        categories={taxonomy.categories}
        subcategories={taxonomy.subcategories}
        brandOptions={brandOptions}
      />
    </div>
  );
}
