import type { MetadataRoute } from "next";
import { and, eq, inArray } from "drizzle-orm";
import { db, isDatabaseNotReadyError, products } from "@/db";
import type { BrandOption } from "@/db/taxonomy";
import { getPublicBrandOptions } from "@/lib/brand-queries";
import {
  getPublishedCategoriesWithCounts,
  type CategorySummary,
} from "@/lib/catalog-queries";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/+$/, "") ||
    "https://biharijitraders.com";

  let publishedCategories: CategorySummary[] = [];
  let visibleBrands: BrandOption[] = [];
  let publishedProducts: Array<{ slug: string; updatedAt: string }> = [];

  try {
    [publishedCategories, visibleBrands] = await Promise.all([
      getPublishedCategoriesWithCounts(),
      getPublicBrandOptions(),
    ]);
    const categoryIds = publishedCategories.map((c) => c.id);
    const brandNames = visibleBrands.map((b) => b.name);
    if (categoryIds.length > 0 && brandNames.length > 0) {
      publishedProducts = await db
        .select({ slug: products.slug, updatedAt: products.updatedAt })
        .from(products)
        .where(
          and(
            eq(products.visibility, "published"),
            inArray(products.categoryId, categoryIds),
            inArray(products.brand, brandNames)
          )
        );
    }
  } catch (err) {
    if (!isDatabaseNotReadyError(err)) throw err;
  }

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${siteUrl}/`, changeFrequency: "daily", priority: 1.0 },
    { url: `${siteUrl}/catalogue`, changeFrequency: "daily", priority: 0.9 },
    { url: `${siteUrl}/brands`, changeFrequency: "weekly", priority: 0.85 },
    { url: `${siteUrl}/about`, changeFrequency: "monthly", priority: 0.6 },
    { url: `${siteUrl}/privacy`, changeFrequency: "yearly", priority: 0.3 },
    { url: `${siteUrl}/terms`, changeFrequency: "yearly", priority: 0.3 },
  ];

  const categoryRoutes: MetadataRoute.Sitemap = publishedCategories.map((c) => ({
    url: `${siteUrl}/category/${c.slug}`,
    changeFrequency: "weekly",
    priority: 0.85,
  }));

  const brandRoutes: MetadataRoute.Sitemap = visibleBrands.map((b) => ({
    url: `${siteUrl}/brand/${b.slug}`,
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  const productRoutes: MetadataRoute.Sitemap = publishedProducts.map((p) => ({
    url: `${siteUrl}/product/${p.slug}`,
    lastModified: p.updatedAt ? new Date(p.updatedAt) : undefined,
    changeFrequency: "weekly",
    priority: 0.75,
  }));

  return [...staticRoutes, ...categoryRoutes, ...brandRoutes, ...productRoutes];
}
