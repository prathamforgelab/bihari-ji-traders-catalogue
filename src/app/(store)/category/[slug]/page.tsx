import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  getPublishedCategoriesWithCounts,
  getDynamicFacets,
  searchCatalog,
} from "@/lib/catalog-queries";
import { CatalogBrowser } from "@/components/CatalogBrowser";
import { getPublicBrandOptions } from "@/lib/brand-queries";

export const dynamic = "force-dynamic";

function strParam(
  sp: Record<string, string | string[] | undefined>,
  key: string
): string | undefined {
  const v = sp[key];
  return typeof v === "string" && v.trim() ? v.trim() : undefined;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const categories = await getPublishedCategoriesWithCounts();
  const cat = categories.find((c) => c.slug === slug);
  if (!cat) return { title: "Category Not Found" };

  return {
    title: `${cat.name} (${cat.publishedCount} Models)`,
    description:
      cat.description ||
      `Browse ${cat.publishedCount} verified ${cat.name} models with official specifications and manufacturer MRP when verified at Bihari Ji Traders, Kanpur Nagar.`,
    alternates: {
      canonical: `/category/${cat.slug}`,
    },
  };
}

export default async function CategoryPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { slug } = await params;
  const sp = await searchParams;

  const categories = await getPublishedCategoriesWithCounts();
  const currentCategory = categories.find((c) => c.slug === slug);
  if (!currentCategory) notFound();

  const q = strParam(sp, "q");
  const brand = strParam(sp, "brand");
  const subcategory = strParam(sp, "subcategory");
  const induction = strParam(sp, "induction");
  const material = strParam(sp, "material");
  const finish = strParam(sp, "finish");
  const productType = strParam(sp, "productType");
  const capacityBucket = strParam(sp, "capacity");
  const sort = strParam(sp, "sort") || "featured";
  const page = Math.max(parseInt(strParam(sp, "page") || "1", 10) || 1, 1);

  const [facets, results, brandOptions] = await Promise.all([
    getDynamicFacets({ categorySlug: slug, brandSlug: brand }),
    searchCatalog({
      q,
      brand,
      category: slug,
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
              <li>
                <Link href="/catalogue" className="hover:text-[#B91C1C]">
                  Catalogue
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li className="font-medium text-stone-900">
                {currentCategory.name}
              </li>
            </ol>
          </nav>

          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h1 className="font-display text-2xl font-extrabold tracking-tight text-stone-900 sm:text-3xl">
              {currentCategory.name}
            </h1>
            <span className="rounded-full bg-stone-100 px-3 py-1 text-xs font-semibold text-stone-700">
              {currentCategory.publishedCount} published models
            </span>
          </div>

          {currentCategory.description && (
            <p className="mt-1.5 max-w-3xl text-sm text-stone-600">
              {currentCategory.description}
            </p>
          )}

          {currentCategory.subcategories.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-2">
              <Link
                href={`/category/${currentCategory.slug}`}
                className={`rounded-full border px-3 py-1 text-xs font-medium transition ${
                  !subcategory
                    ? "border-[#B91C1C] bg-[#B91C1C] text-white"
                    : "border-stone-200 bg-stone-50 text-stone-700 hover:border-stone-300"
                }`}
              >
                All {currentCategory.name}
              </Link>
              {currentCategory.subcategories.map((sub) => (
                <Link
                  key={sub.id}
                  href={`/category/${currentCategory.slug}?subcategory=${encodeURIComponent(sub.slug)}`}
                  className={`rounded-full border px-3 py-1 text-xs font-medium transition ${
                    subcategory === sub.slug
                      ? "border-[#B91C1C] bg-[#B91C1C] text-white"
                      : "border-stone-200 bg-stone-50 text-stone-700 hover:border-stone-300"
                  }`}
                >
                  {sub.name} ({sub.publishedCount})
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>

      <CatalogBrowser
        basePath={`/category/${slug}`}
        lockedCategorySlug={slug}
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
          category: slug,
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
