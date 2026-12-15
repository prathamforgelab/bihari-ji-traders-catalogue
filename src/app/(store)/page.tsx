import Link from "next/link";
import Image from "next/image";
import { connection } from "next/server";
import { ArrowRight, Layers, MapPin, ShieldCheck } from "lucide-react";
import { getSiteSettings } from "@/lib/settings";
import { getPublishedCategoriesWithCounts, getBrandCounts, searchCatalog, type CategorySummary, type CatalogProductCard } from "@/lib/catalog-queries";
import { isDatabaseNotReadyError } from "@/db";
import { BRAND_OPTIONS, type BrandOption } from "@/db/taxonomy";
import { getPublicBrandOptions } from "@/lib/brand-queries";
import { ProductCard } from "@/components/ProductCard";
import { getPublicModelReference } from "@/lib/format";

export const revalidate = 300;

export default async function HomePage() {
  const settings = await getSiteSettings();
  let categories: CategorySummary[] = [];
  let counts: Array<{brand:string;count:number}> = [];
  let featured: {items:CatalogProductCard[]} = {items:[]};
  let brandOptions: BrandOption[] = BRAND_OPTIONS;
  try {
    [categories, counts, featured, brandOptions] = await Promise.all([
      getPublishedCategoriesWithCounts(), getBrandCounts(), searchCatalog({sort:"featured",page:1,pageSize:8}), getPublicBrandOptions()
    ]);
  } catch (err) {
    if (!isDatabaseNotReadyError(err)) throw err;
    await connection();
  }
  const brandCount = new Map(counts.map((item)=>[item.brand,item.count]));
  const total = categories.reduce((sum,cat)=>sum+cat.publishedCount,0);
  const title = settings.heroTitle === "Explore the Complete Hawkins Kitchen Range" ? "Every kitchen deserves better." : settings.heroTitle;

  return (
    <div className="bg-[var(--page-bg)]">
      <section className="hero-shell border-b border-stone-200/80">
        <div className="mx-auto grid max-w-7xl items-center gap-8 px-4 py-10 sm:px-6 sm:py-14 lg:grid-cols-2 lg:gap-14 lg:px-8 lg:py-20">
          <div className="space-y-5">
            <p className="eyebrow-label">The kitchen collection</p>
            <h1 className="max-w-2xl text-4xl font-semibold leading-[1.04] tracking-[-0.045em] text-stone-900 sm:text-5xl lg:text-6xl">{title}</h1>
            <p className="max-w-xl text-base leading-7 text-stone-600 sm:text-lg">{settings.heroSubtitle}</p>
            <div className="flex flex-wrap gap-3">
              <Link href="/catalogue" className="button-primary">{settings.heroCtaLabel || "Explore catalogue"} <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
              <Link href="/brands" className="button-secondary">Meet the brands</Link>
            </div>
            <div className="flex flex-wrap gap-x-5 gap-y-2 border-t border-stone-200/80 pt-5 text-xs text-stone-600">
              <span className="inline-flex items-center gap-1.5"><MapPin className="h-3.5 w-3.5 text-[#B91C1C]" aria-hidden="true" />{settings.storeName} · {settings.locationText}</span>
              <span className="inline-flex items-center gap-1.5"><ShieldCheck className="h-3.5 w-3.5 text-[#B91C1C]" aria-hidden="true" />Verified details where available</span>
            </div>
            <p className="text-xs text-stone-500">A product showcase for browsing. No online ordering or checkout.</p>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:gap-4">
            {featured.items.length ? featured.items.slice(0,3).map((product,index)=>(
              <Link key={product.id} href={"/product/"+product.slug} className={"product-feature-card group overflow-hidden rounded-3xl border border-stone-200/80 bg-white p-3 transition duration-300 hover:-translate-y-1 hover:shadow-xl sm:p-4 "+(index===0?"col-span-2 grid grid-cols-[1fr_42%] items-center":"")}>
                <div className={"relative aspect-square "+(index===0?"w-full":"mx-auto w-full max-w-48")}>
                  {product.primaryImageUrl&&<Image src={product.primaryImageUrl} alt={product.primaryImageAlt||product.displayName} fill priority={index===0} sizes="(max-width: 640px) 46vw, 320px" className="object-contain p-2 transition-transform duration-500 group-hover:scale-105"/>}
                </div>
                <div className={index===0?"space-y-2":"mt-2"}>
                  {getPublicModelReference(product.brand, product.modelCode) && <p className="font-mono text-[11px] text-stone-500">{getPublicModelReference(product.brand, product.modelCode)}</p>}
                  <p className="line-clamp-2 text-sm font-semibold text-stone-900">{product.displayName}</p>
                  <p className="text-xs text-stone-500">{product.brand}</p>
                </div>
              </Link>
            )):<div className="col-span-2 flex min-h-64 items-center justify-center rounded-3xl border border-stone-200/80 bg-white p-8 text-center text-sm text-stone-500">Browse the catalogue to explore product information.</div>}
          </div>
        </div>
      </section>

      <section aria-labelledby="categories-heading" className="section-shell">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
          <p className="eyebrow-label">Browse by category</p>
          <h2 id="categories-heading" className="mt-2 text-2xl font-semibold tracking-tight text-stone-900 sm:text-3xl">Find your next kitchen essential.</h2>
          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {categories.map((category)=><Link key={category.id} href={"/category/"+category.slug} className="category-card group overflow-hidden rounded-2xl border border-stone-200/80 bg-white p-3 transition duration-300 hover:-translate-y-1 hover:shadow-lg sm:p-4">
              <div className="relative aspect-[1.25] overflow-hidden rounded-xl bg-stone-50">
                {category.imageUrl?<Image src={category.imageUrl} alt={category.name} fill sizes="(max-width: 640px) 44vw, 240px" className="object-contain p-3 transition-transform duration-500 group-hover:scale-105"/>:<div className="flex h-full items-center justify-center text-stone-400"><Layers className="h-8 w-8" aria-hidden="true"/></div>}
              </div>
              <div className="mt-3 flex items-start justify-between gap-2"><span className="text-sm font-semibold leading-snug text-stone-900">{category.name}</span><ArrowRight className="h-4 w-4 shrink-0 text-stone-400 transition group-hover:translate-x-1" aria-hidden="true"/></div>
              <span className="mt-1 block text-xs text-stone-500">{category.publishedCount} models</span>
            </Link>)}
          </div>
        </div>
      </section>

      <section aria-labelledby="brands-heading" className="section-tint border-y border-stone-200/80">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
          <p className="eyebrow-label">Explore by brand</p>
          <h2 id="brands-heading" className="mt-2 text-2xl font-semibold tracking-tight text-stone-900 sm:text-3xl">Familiar names. Clear product details.</h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-stone-600">Explore product collections from Hawkins, Futura, Miss Mary, Quik, and Mr. Cook.</p>
          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {brandOptions.map((brand)=>{
              const count=brandCount.get(brand.name)??0;
              return <Link key={brand.slug} href={"/brand/"+brand.slug} className="brand-card group flex min-h-40 min-w-0 flex-col justify-between overflow-hidden rounded-2xl border border-stone-200/80 bg-white p-4 transition duration-300 hover:-translate-y-1 hover:shadow-lg">
                <div className="min-w-0"><p className="font-display text-base font-semibold text-stone-900 sm:text-lg">{brand.name.replace(/\//g, "/\u200b")}</p><p className="mt-2 line-clamp-3 break-words text-xs leading-5 text-stone-600">{brand.summary}</p></div>
                <span className="mt-4 inline-flex items-center justify-between gap-2 text-xs font-semibold text-[#B91C1C]">{brand.name==="Mr. Cook"&&count===0?"Verifying catalogue":count+" models"}<ArrowRight className="h-3.5 w-3.5" aria-hidden="true"/></span>
              </Link>;
            })}
          </div>
        </div>
      </section>

      <section aria-labelledby="featured-heading" className="section-shell">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div><p className="eyebrow-label">The catalogue</p><h2 id="featured-heading" className="mt-2 text-2xl font-semibold tracking-tight text-stone-900 sm:text-3xl">Featured models</h2><p className="mt-2 max-w-xl text-sm leading-6 text-stone-600">Product details and manufacturer prices are shown only when available and verified.</p></div>
            <Link href="/catalogue" className="button-secondary">Browse {total} listed models <ArrowRight className="h-4 w-4" aria-hidden="true"/></Link>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">{featured.items.map((product,index)=><ProductCard key={product.id} product={product} priorityImage={index<4}/>)}</div>
        </div>
      </section>
      <section className="section-shell border-t border-stone-200/80">
        <div className="mx-auto grid max-w-7xl gap-6 px-4 py-10 sm:px-6 sm:py-14 lg:grid-cols-[1fr_auto] lg:items-center lg:px-8">
          <div><p className="eyebrow-label">Visit the showroom</p><h2 className="mt-2 text-2xl font-semibold tracking-tight text-stone-900 sm:text-3xl">Product information, with a local point of contact.</h2><p className="mt-2 text-sm text-stone-600">{settings.storeName} · {settings.locationText}</p></div>
          <Link href="/about#location" className="button-secondary w-fit">Store details <ArrowRight className="h-4 w-4" aria-hidden="true"/></Link>
        </div>
      </section>
    </div>
  );
}
