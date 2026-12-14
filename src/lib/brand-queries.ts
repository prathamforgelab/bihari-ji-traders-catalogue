import { asc, eq, sql } from "drizzle-orm";
import { db, brands, products, isDatabaseNotReadyError, type BrandRow } from "@/db";
import { BRAND_OPTIONS, type BrandOption } from "@/db/taxonomy";

export interface AdminBrandOption extends BrandRow {
  productCount: number;
}

function fallbackBrandOptions(): BrandOption[] {
  return BRAND_OPTIONS.map((brand, index) => ({
    ...brand,
    sortOrder: index + 1,
    isVisible: true,
  }));
}

export async function getPublicBrandOptions(): Promise<BrandOption[]> {
  try {
    const rows = await db
      .select()
      .from(brands)
      .where(eq(brands.isVisible, true))
      .orderBy(asc(brands.sortOrder), asc(brands.name));
    return rows.length ? rows : fallbackBrandOptions();
  } catch (error) {
    if (!isDatabaseNotReadyError(error)) throw error;
    return fallbackBrandOptions();
  }
}

export async function getBrandBySlug(slug: string): Promise<BrandOption | null> {
  try {
    const rows = await db.select().from(brands).where(eq(brands.slug, slug)).limit(1);
    const brand = rows[0];
    if (!brand || !brand.isVisible) return null;
    return brand;
  } catch (error) {
    if (!isDatabaseNotReadyError(error)) throw error;
    return BRAND_OPTIONS.find((brand) => brand.slug === slug) ?? null;
  }
}

export async function getAdminBrandOptions(): Promise<AdminBrandOption[]> {
  const [rows, counts] = await Promise.all([
    db.select().from(brands).orderBy(asc(brands.sortOrder), asc(brands.name)),
    db.select({ brand: products.brand, count: sql<number>`count(*)` }).from(products).groupBy(products.brand),
  ]);
  const countByName = new Map(counts.map((row) => [row.brand.toLowerCase(), Number(row.count)]));
  return rows.map((brand) => ({
    ...brand,
    productCount: countByName.get(brand.name.toLowerCase()) ?? 0,
  }));
}

export async function isRegisteredBrandName(name: string): Promise<boolean> {
  const normalized = name.trim().toLowerCase();
  if (!normalized) return false;
  try {
    const rows = await db
      .select({ id: brands.id })
      .from(brands)
      .where(sql`lower(${brands.name}) = ${normalized}`)
      .limit(1);
    return rows.length > 0;
  } catch (error) {
    if (!isDatabaseNotReadyError(error)) throw error;
    return BRAND_OPTIONS.some((brand) => brand.name.toLowerCase() === normalized);
  }
}
