import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getBrandBySlug, getPublicBrandOptions } from "@/lib/brand-queries";
import {
  getPublishedCategoriesWithCounts,
  getDynamicFacets,
  searchCatalog,
} from "@/lib/catalog-queries";
import { CatalogBrowser } from "@/components/CatalogBrowser";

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
  const brand = await getBrandBySlug(slug);
  if (!brand) return { title: "Brand Not Found" };

  return {
    title: `${brand.name} Official Catalogue`,
    description: brand.summary,
    alternates: {
      canonical: `/brand/${brand.slug}`,
    },
  };
}

export default async function BrandPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { slug } = await params;
  const sp = await searchParams;
  const [brandObj, brandOptions] = await Promise.all([
    getBrandBySlug(slug),
    getPublicBrandOptions(),
  ]);
  if (!brandObj) notFound();

  const q = strParam(sp, "q");
  const category = strParam(sp, "category");
  const subcategory = strParam(sp, "subcategory");
  const induction = strParam(sp, "induction");
  const material = strParam(sp, "material");
  const finish = strParam(sp, "finish");
  const productType = strParam(sp, "productType");
  const capacityBucket = strParam(sp, "capacity");
  const sort = strParam(sp, "sort") || "featured";
  const page = Math.max(parseInt(strParam(sp, "page") || "1", 10) || 1, 1);

  const [categories, facets, results] = await Promise.all([
    getPublishedCategoriesWithCounts(),
    getDynamicFacets({ categorySlug: category, brandSlug: slug }),
    searchCatalog({
      q,
      brand: slug,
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
              <li className="font-medium text-stone-900">{brandObj.name}</li>
            </ol>
          </nav>

          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h1 className="font-display text-2xl font-extrabold tracking-tight text-stone-900 sm:text-3xl">
              {brandObj.name} Products
            </h1>
            <span className="rounded-full bg-stone-100 px-3 py-1 text-xs font-semibold text-stone-700">
              {results.total} matching models
            </span>
          </div>
          <p className="mt-1.5 max-w-3xl text-sm text-stone-600">
            {brandObj.summary}
          </p>
        </div>
      </div>

      {slug === "mr-cook" && results.total === 0 && (
        <section className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 lg:px-8" aria-labelledby="mr-cook-status">
          <div className="rounded-2xl border border-stone-200 bg-white p-5 sm:p-6">
            <h2 id="mr-cook-status" className="text-base font-semibold text-stone-900">Mr. Cook catalogue listings are being prepared</h2>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-stone-600">Product models, specifications, prices, and images will appear here after each item is verified against an official source and its image use is authorized.</p>
          </div>
        </section>
      )}
      <CatalogBrowser
        basePath={`/brand/${slug}`}
        lockedBrandSlug={slug}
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
          brand: brandObj.name,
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
