import Link from "next/link";
import Image from "next/image";
import { connection } from "next/server";
import {
  ArrowRight,
  ShieldCheck,
  BookOpen,
  Layers,
  MapPin,
  CheckCircle2,
} from "lucide-react";
import { getSiteSettings } from "@/lib/settings";
import {
  getPublishedCategoriesWithCounts,
  getBrandCounts,
  searchCatalog,
  type CategorySummary,
  type CatalogProductCard,
} from "@/lib/catalog-queries";
import { isDatabaseNotReadyError } from "@/db";
import { BRAND_OPTIONS } from "@/db/taxonomy";
import { ProductCard } from "@/components/ProductCard";

export const revalidate = 300;

export default async function HomePage() {
  const settings = await getSiteSettings();
  let categories: CategorySummary[] = [];
  let brandCounts: Array<{ brand: string; count: number }> = [];
  let featuredResult: { items: CatalogProductCard[] } = { items: [] };

  try {
    [categories, brandCounts, featuredResult] = await Promise.all([
      getPublishedCategoriesWithCounts(),
      getBrandCounts(),
      searchCatalog({ sort: "featured", page: 1, pageSize: 8 }),
    ]);
  } catch (err) {
    if (!isDatabaseNotReadyError(err)) throw err;
    await connection();
  }

  const brandCountMap = new Map(brandCounts.map((b) => [b.brand, b.count]));
  const totalPublished = categories.reduce(
    (sum, c) => sum + c.publishedCount,
    0
  );

  const heroProducts = featuredResult.items.slice(0, 3);

  return (
    <div className="bg-[#FCFBF9]">
      {/* 4. Circular Category Thumbnails Row */}
      {categories.length > 0 && (
        <section
          aria-label="Browse by product category"
          className="border-b border-stone-200/80 bg-white py-5"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex items-start justify-start gap-4 overflow-x-auto pb-1 sm:justify-center sm:gap-6">
              {categories.map((cat) => (
                <Link
                  key={cat.id}
                  href={`/category/${cat.slug}`}
                  className="group flex w-24 shrink-0 flex-col items-center text-center sm:w-28"
                >
                  <div className="relative flex h-20 w-20 items-center justify-center overflow-hidden rounded-full border-2 border-stone-200 bg-white shadow-xs transition duration-200 group-hover:scale-105 group-hover:border-[#B91C1C] sm:h-24 sm:w-24">
                    {cat.imageUrl ? (
                      <Image
                        src={cat.imageUrl}
                        alt={cat.name}
                        fill
                        sizes="96px"
                        className="object-contain p-2"
                      />
                    ) : (
                      <Layers className="h-7 w-7 text-stone-400" />
                    )}
                  </div>
                  <span className="mt-2 text-xs font-semibold leading-tight text-stone-800 group-hover:text-[#B91C1C]">
                    {cat.name}
                  </span>
                  <span className="mt-0.5 text-[11px] text-stone-500">
                    {cat.publishedCount} items
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 5. Wide Kitchen-Appliance Hero Banner */}
      <section className="relative overflow-hidden border-b border-stone-200 bg-gradient-to-br from-[#FAF6F0] via-[#FCFBF9] to-[#F4EFEA]">
        <div className="mx-auto grid max-w-7xl items-center gap-8 px-4 py-10 sm:px-6 sm:py-14 lg:grid-cols-12 lg:gap-10 lg:px-8 lg:py-16">
          <div className="space-y-5 lg:col-span-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-red-200 bg-red-50 px-3 py-1 text-xs font-semibold text-[#B91C1C]">
              <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>
                {settings.storeName} • Kanpur Nagar, Uttar Pradesh
              </span>
            </div>

            <h1 className="font-display text-3xl font-extrabold tracking-tight text-stone-900 sm:text-4xl lg:text-5xl">
              {settings.heroTitle}
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-stone-600">
              {settings.heroSubtitle}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href="/catalogue"
                className="inline-flex items-center gap-2 rounded-lg bg-[#B91C1C] px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#991B1B]"
              >
                <span>{settings.heroCtaLabel || "Explore catalogue"}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>

              <Link
                href="/category/pressure-cookers"
                className="inline-flex items-center gap-2 rounded-lg border border-stone-300 bg-white px-5 py-3 text-sm font-semibold text-stone-800 transition hover:border-stone-400 hover:bg-stone-50"
              >
                <span>Pressure Cookers</span>
              </Link>
            </div>

            <div className="grid grid-cols-3 gap-4 border-t border-stone-200/80 pt-5 text-xs">
              <div>
                <p className="font-mono text-lg font-bold text-stone-900">
                  {totalPublished > 0 ? totalPublished : "583"}
                </p>
                <p className="text-stone-600">Distinct Model Variants</p>
              </div>
              <div>
                <p className="font-mono text-lg font-bold text-stone-900">4</p>
                <p className="text-stone-600">Hawkins Group Brands</p>
              </div>
              <div>
                <p className="font-mono text-lg font-bold text-stone-900">MRP</p>
                <p className="text-stone-600">Verified Manufacturer Rates</p>
              </div>
            </div>
          </div>

          {/* Real Product Visual Showcase */}
          <div className="lg:col-span-6">
            <div className="grid grid-cols-2 gap-3 sm:gap-4">
              {heroProducts.length > 0 ? (
                <>
                  <Link
                    href={`/product/${heroProducts[0].slug}`}
                    className="group relative col-span-2 flex items-center justify-between gap-4 overflow-hidden rounded-2xl border border-stone-200/90 bg-white p-5 shadow-xs transition hover:border-[#B91C1C]/40 hover:shadow-md sm:p-6"
                  >
                    <div className="space-y-1.5">
                      <span className="inline-block rounded bg-red-50 px-2 py-0.5 font-mono text-[11px] font-semibold text-[#B91C1C]">
                        {heroProducts[0].modelCode}
                      </span>
                      <h2 className="font-display text-base font-bold text-stone-900 group-hover:text-[#B91C1C] sm:text-lg">
                        {heroProducts[0].displayName}
                      </h2>
                      <p className="text-xs text-stone-500">
                        {heroProducts[0].brand} • {heroProducts[0].categoryName}
                      </p>
                    </div>
                    <div className="relative h-28 w-28 shrink-0 sm:h-36 sm:w-36">
                      {heroProducts[0].primaryImageUrl && (
                        <Image
                          src={heroProducts[0].primaryImageUrl}
                          alt={
                            heroProducts[0].primaryImageAlt ||
                            heroProducts[0].displayName
                          }
                          fill
                          priority
                          sizes="144px"
                          className="object-contain transition-transform duration-300 group-hover:scale-105"
                        />
                      )}
                    </div>
                  </Link>

                  {heroProducts.slice(1, 3).map((hp) => (
                    <Link
                      key={hp.id}
                      href={`/product/${hp.slug}`}
                      className="group flex flex-col justify-between rounded-2xl border border-stone-200/90 bg-white p-4 shadow-xs transition hover:border-[#B91C1C]/40 hover:shadow-md"
                    >
                      <div className="relative mx-auto aspect-square w-full max-w-[140px]">
                        {hp.primaryImageUrl && (
                          <Image
                            src={hp.primaryImageUrl}
                            alt={hp.primaryImageAlt || hp.displayName}
                            fill
                            sizes="140px"
                            className="object-contain p-2 transition-transform duration-300 group-hover:scale-105"
                          />
                        )}
                      </div>
                      <div className="mt-2">
                        <span className="font-mono text-[10px] font-semibold text-[#B91C1C]">
                          {hp.modelCode}
                        </span>
                        <p className="line-clamp-1 text-xs font-semibold text-stone-900 group-hover:text-[#B91C1C]">
                          {hp.displayName}
                        </p>
                      </div>
                    </Link>
                  ))}
                </>
              ) : (
                <div className="col-span-2 rounded-2xl border border-stone-200 bg-white p-10 text-center text-sm text-stone-500">
                  Import the official Hawkins manifest to populate product photography.
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Brand Navigation Strip */}
      <section className="border-b border-stone-200/80 bg-white py-8">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-5 flex items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-xl font-bold text-stone-900 sm:text-2xl">
                Explore by Brand
              </h2>
              <p className="mt-1 text-sm text-stone-600">
                Browse genuine models across Hawkins Cookers Limited lines and universal spare parts.
              </p>
            </div>
            <Link
              href="/catalogue"
              className="hidden text-xs font-semibold text-[#B91C1C] hover:underline sm:inline"
            >
              View all brands →
            </Link>
          </div>

          <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-5">
            {BRAND_OPTIONS.map((b) => {
              const count = brandCountMap.get(b.name) ?? 0;
              if (count === 0) return null;
              return (
                <Link
                  key={b.slug}
                  href={`/brand/${b.slug}`}
                  className="group flex flex-col justify-between rounded-xl border border-stone-200 bg-[#FCFBF9] p-4 transition hover:border-[#B91C1C] hover:bg-white hover:shadow-sm"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="font-display text-base font-bold text-stone-900 group-hover:text-[#B91C1C]">
                        {b.name}
                      </span>
                      <span className="rounded-full bg-stone-200/70 px-2 py-0.5 font-mono text-[11px] font-semibold text-stone-700">
                        {count}
                      </span>
                    </div>
                    <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-stone-600">
                      {b.summary}
                    </p>
                  </div>
                  <span className="mt-3 text-xs font-semibold text-[#B91C1C]">
                    Explore {b.name} →
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Featured & Curated Products Grid */}
      <section className="py-10 sm:py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-xl font-bold text-stone-900 sm:text-2xl">
                Featured Catalogue Models
              </h2>
              <p className="mt-1 text-sm text-stone-600">
                Every capacity, colour, and finish variant maintains its own verified model code and specification page.
              </p>
            </div>
            <Link
              href="/catalogue"
              className="inline-flex items-center gap-1.5 rounded-lg border border-stone-300 bg-white px-4 py-2 text-xs font-semibold text-stone-800 transition hover:border-[#B91C1C] hover:text-[#B91C1C]"
            >
              <span>Browse all {totalPublished} products</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {featuredResult.items.map((item, idx) => (
              <ProductCard
                key={item.id}
                product={item}
                priorityImage={idx < 4}
              />
            ))}
          </div>

          <div className="mt-8 text-center">
            <Link
              href="/catalogue"
              className="inline-flex items-center gap-2 rounded-lg bg-[#B91C1C] px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#991B1B]"
            >
              <span>Browse all products</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* 6. Promotional / Editorial Banners */}
      <section className="border-t border-stone-200 bg-white py-12">
        <div className="mx-auto max-w-7xl space-y-6 px-4 sm:px-6 lg:px-8">
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="flex flex-col justify-between rounded-2xl border border-stone-200 bg-gradient-to-br from-[#FEF2F2] via-white to-[#FAF8F5] p-6 sm:p-8">
              <div className="space-y-3">
                <span className="inline-flex items-center gap-1.5 rounded-md bg-[#B91C1C] px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-white">
                  <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  Pressure Cookers
                </span>
                <h3 className="font-display text-2xl font-bold text-stone-900">
                  Inside-Fitting Safety &amp; 5-Year Guarantee
                </h3>
                <p className="text-sm leading-relaxed text-stone-600">
                  From Hawkins Classic and Contura to Futura Stainless Steel, Miss Mary, and Quik — every domestic Hawkins pressure cooker carries BIS/ISI certification, an inside-fitting pressure-locked lid, and a five-year manufacturer guarantee.
                </p>
              </div>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  href="/category/pressure-cookers"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-stone-900 px-4 py-2.5 text-xs font-semibold text-white hover:bg-stone-800"
                >
                  <span>Browse Pressure Cookers</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <Link
                  href="/catalogue?category=pressure-cookers&induction=true"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-stone-300 bg-white px-4 py-2.5 text-xs font-semibold text-stone-800 hover:bg-stone-50"
                >
                  <span>Induction-Compatible Models</span>
                </Link>
              </div>
            </div>

            <div className="flex flex-col justify-between rounded-2xl border border-stone-200 bg-gradient-to-br from-[#F4F3F0] via-white to-[#FAF8F5] p-6 sm:p-8">
              <div className="space-y-3">
                <span className="inline-flex items-center gap-1.5 rounded-md bg-stone-900 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-white">
                  <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                  Cookware, Glassware &amp; Electricals
                </span>
                <h3 className="font-display text-2xl font-bold text-stone-900">
                  Hard Anodised, Tri-Ply Steel, Cast Iron &amp; Appliances
                </h3>
                <p className="text-sm leading-relaxed text-stone-600">
                  Filter cookware by material, coating, capacity, or induction compatibility. Compare related models and inspect thickness, carton weight, and power ratings before reaching Bihari Ji Traders in Kanpur Nagar.
                </p>
              </div>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  href="/category/cookware"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#B91C1C] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#991B1B]"
                >
                  <span>Explore Cookware</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <Link
                  href="/category/kitchen-electricals"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-stone-300 bg-white px-4 py-2.5 text-xs font-semibold text-stone-800 hover:bg-stone-50"
                >
                  <span>Kitchen Electricals</span>
                </Link>
              </div>
            </div>
          </div>

          <div className="flex flex-col items-start justify-between gap-6 rounded-2xl border border-stone-200 bg-[#FAF7F3] p-6 sm:flex-row sm:items-center sm:p-8">
            <div className="max-w-2xl space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#B91C1C]">
                <BookOpen className="h-4 w-4" aria-hidden="true" />
                <span>Genuine Parts &amp; Official Documentation</span>
              </div>
              <h3 className="font-display text-xl font-bold text-stone-900">
                Manuals, Supplementary Notes, Gaskets &amp; Safety Valves
              </h3>
              <p className="text-sm text-stone-600">
                Find exact replacement gaskets, handles, vent weights, and lids matched by cooker size, plus direct links to official Hawkins instruction PDFs. Visit our Kanpur Nagar showroom daily ({settings.businessHours || "12 PM – 10 PM"}).
              </p>
              <div className="flex flex-wrap gap-4 pt-1 text-xs font-medium text-stone-700">
                <span className="inline-flex items-center gap-1">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-700" />
                  Verified manufacturer MRP only
                </span>
                <span className="inline-flex items-center gap-1">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-700" />
                  100% public discovery — no login needed
                </span>
                <span className="inline-flex items-center gap-1">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-700" />
                  Household &amp; dealer enquiries welcome
                </span>
              </div>
            </div>
            <div className="flex shrink-0 flex-wrap gap-3">
              <Link
                href="/category/accessories-parts"
                className="inline-flex items-center gap-1.5 rounded-lg border border-stone-300 bg-white px-4 py-2.5 text-xs font-semibold text-stone-900 hover:border-[#B91C1C] hover:text-[#B91C1C]"
              >
                <span>Browse Parts &amp; Spares</span>
              </Link>
              <Link
                href="/about"
                className="inline-flex items-center gap-1.5 rounded-lg bg-stone-900 px-4 py-2.5 text-xs font-semibold text-white hover:bg-stone-800"
              >
                <span>Store Info &amp; Hours</span>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
