import type { Metadata } from "next";
import { getAdminTaxonomyOptions } from "@/lib/admin-queries";
import { CategoryManager } from "@/components/admin/CategoryManager";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Categories & Brands — Bihari Ji Traders Admin",
  robots: { index: false, follow: false },
};

export default async function AdminTaxonomyPage() {
  const taxonomy = await getAdminTaxonomyOptions();

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-2xl font-extrabold text-stone-900">
          Categories &amp; Brand Structure
        </h1>
        <p className="text-xs text-stone-600">
          Update display names, editorial descriptions, sort order, and storefront visibility for each product category.
        </p>
      </div>

      <CategoryManager
        initialCategories={taxonomy.categories}
        subcategories={taxonomy.subcategories}
      />
    </div>
  );
}
