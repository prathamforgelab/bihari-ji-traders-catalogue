import type { Metadata } from "next";
import Link from "next/link";
import {
  getPublishedCategoriesWithCounts,
  getDynamicFacets,
  searchCatalog,
} from "@/lib/catalog-queries";
import { CatalogBrowser } from "@/components/CatalogBrowser";
import { getPublicBrandOptions } from "@/lib/brand-queries";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}): Promise<Metadata> {
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q.trim() : "";
  return {
    title: q ? `Search "${q}" — Full Catalogue` : "All Kitchenware Products Catalogue",
    description:
      "Search and filter the complete Bihari Ji Traders kitchenware product discovery catalogue across Hawkins, Futura, Miss Mary, Quik, and Mr. Cook in Kanpur Nagar, Uttar Pradesh.",
    alternates: {
      canonical: "/catalogue",
    },
  };
}

function strParam(
  sp: Record<string, string | string[] | undefined>,
  key: string
): string | undefined {
  const v = sp[key];
  return typeof v === "string" && v.trim() ? v.trim() : undefined;
}

export default async function CataloguePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const q = strParam(sp, "q");
  const brand = strParam(sp, "brand");
  const category = strParam(sp, "category");
  const subcategory = strParam(sp, "subcategory");
  const induction = strParam(sp, "induction");
  const material = strParam(sp, "material");
  const finish = strParam(sp, "finish");
  const productType = strParam(sp, "productType");
  const capacityBucket = strParam(sp, "capacity");
  const sort = strParam(sp, "sort") || "featured";
  const page = Math.max(parseInt(strParam(sp, "page") || "1", 10) || 1, 1);

  const [categories, facets, results, brandOptions] = await Promise.all([
    getPublishedCategoriesWithCounts(),
    getDynamicFacets({ categorySlug: category, brandSlug: brand }),
    searchCatalog({
      q,
      brand,
      category,
      subcategory,
      induction,
      material,
      finish,
      productType,
      capacityBucket,
      sort,
      page,
      pageSize: 24,
    }),
    getPublicBrandOptions(),
  ]);

  return (
    <div className="bg-[#FCFBF9] pb-12">
      <div className="border-b border-stone-200 bg-white py-6">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <nav aria-label="Breadcrumb" className="mb-2 text-xs text-stone-500">
            <ol className="flex items-center gap-1.5">
              <li>
                <Link href="/" className="hover:text-[#B91C1C]">
                  Home
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li className="font-medium text-stone-900">Catalogue</li>
            </ol>
          </nav>

          <h1 className="font-display text-2xl font-extrabold tracking-tight text-stone-900 sm:text-3xl">
            {q ? `Results for "${q}"` : "Complete Kitchenware Product Catalogue"}
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-stone-600">
            Browse verified models across Hawkins, Futura, Miss Mary, Quik, Mr. Cook, Glassware, and universal spare parts — open to everyone without login.
          </p>
        </div>
      </div>

      <CatalogBrowser
        basePath="/catalogue"
        categories={categories}
        brandOptions={brandOptions}
        facets={facets}
        items={results.items}
        total={results.total}
        page={results.page}
        pageSize={results.pageSize}
        totalPages={results.totalPages}
        activeFilters={{
          q,
          brand,
          category,
          subcategory,
          induction,
          material,
          finish,
          productType,
          capacityBucket,
          sort,
        }}
      />
    </div>
  );
}
