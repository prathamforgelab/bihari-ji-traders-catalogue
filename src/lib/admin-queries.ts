import {
  and,
  asc,
  desc,
  eq,
  sql,
  type SQL,
} from "drizzle-orm";
import {
  db,
  categories,
  subcategories,
  products,
  productImages,
  productSpecs,
  productManuals,
  auditLogs,
  importRuns,
} from "@/db";

export interface AdminDashboardStats {
  totalProducts: number;
  publishedCount: number;
  draftCount: number;
  hiddenCount: number;
  verifiedMrpCount: number;
  pendingMrpCount: number;
  unpublishedMrpCount: number;
  staleMrpCount: number;
  missingImageCount: number;
  missingManualCount: number;
  missingSpecsCount: number;
  byBrand: Array<{ brand: string; count: number }>;
  byCategory: Array<{ id: string; name: string; count: number }>;
  recentAuditLogs: Array<typeof auditLogs.$inferSelect>;
  recentImportRuns: Array<typeof importRuns.$inferSelect>;
}

export async function getAdminDashboardStats(): Promise<AdminDashboardStats> {
  const staleCutoff = new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString();

  const [
    statusCounts,
    mrpCounts,
    staleMrpRes,
    missingImgRes,
    missingManualRes,
    missingSpecsRes,
    byBrandRows,
    byCatRows,
    recentLogs,
    recentImports,
  ] = await Promise.all([
    db
      .select({ visibility: products.visibility, count: sql<number>`count(*)` })
      .from(products)
      .groupBy(products.visibility),
    db
      .select({ mrpStatus: products.mrpStatus, count: sql<number>`count(*)` })
      .from(products)
      .groupBy(products.mrpStatus),
    db
      .select({ count: sql<number>`count(*)` })
      .from(products)
      .where(
        and(
          eq(products.mrpStatus, "verified"),
          sql`(${products.mrpVerifiedAt} IS NULL OR ${products.mrpVerifiedAt} < ${staleCutoff})`
        )
      ),
    db
      .select({ count: sql<number>`count(*)` })
      .from(products)
      .where(
        sql`NOT EXISTS (SELECT 1 FROM ${productImages} WHERE ${productImages.productId} = ${products.id})`
      ),
    db
      .select({ count: sql<number>`count(*)` })
      .from(products)
      .where(
        and(
          sql`${products.categoryId} IN ('cat-pressure-cookers', 'cat-cookware', 'cat-kitchen-electricals', 'cat-gas-stoves')`,
          sql`NOT EXISTS (SELECT 1 FROM ${productManuals} WHERE ${productManuals.productId} = ${products.id})`
        )
      ),
    db
      .select({ count: sql<number>`count(*)` })
      .from(products)
      .where(
        sql`NOT EXISTS (SELECT 1 FROM ${productSpecs} WHERE ${productSpecs.productId} = ${products.id})`
      ),
    db
      .select({ brand: products.brand, count: sql<number>`count(*)` })
      .from(products)
      .groupBy(products.brand)
      .orderBy(desc(sql`count(*)`)),
    db
      .select({
        id: categories.id,
        name: categories.name,
        count: sql<number>`count(${products.id})`,
      })
      .from(categories)
      .leftJoin(products, eq(categories.id, products.categoryId))
      .groupBy(categories.id, categories.name)
      .orderBy(asc(categories.sortOrder)),
    db.select().from(auditLogs).orderBy(desc(auditLogs.createdAt)).limit(15),
    db.select().from(importRuns).orderBy(desc(importRuns.createdAt)).limit(5),
  ]);

  const statusMap = new Map(statusCounts.map((r) => [r.visibility, Number(r.count)]));
  const mrpMap = new Map(mrpCounts.map((r) => [r.mrpStatus, Number(r.count)]));

  const publishedCount = statusMap.get("published") ?? 0;
  const draftCount = statusMap.get("draft") ?? 0;
  const hiddenCount = statusMap.get("hidden") ?? 0;

  return {
    totalProducts: publishedCount + draftCount + hiddenCount,
    publishedCount,
    draftCount,
    hiddenCount,
    verifiedMrpCount: mrpMap.get("verified") ?? 0,
    pendingMrpCount: mrpMap.get("pending") ?? 0,
    unpublishedMrpCount: mrpMap.get("unpublished") ?? 0,
    staleMrpCount: Number(staleMrpRes[0]?.count ?? 0),
    missingImageCount: Number(missingImgRes[0]?.count ?? 0),
    missingManualCount: Number(missingManualRes[0]?.count ?? 0),
    missingSpecsCount: Number(missingSpecsRes[0]?.count ?? 0),
    byBrand: byBrandRows.map((r) => ({ brand: r.brand, count: Number(r.count) })),
    byCategory: byCatRows.map((r) => ({
      id: r.id,
      name: r.name,
      count: Number(r.count),
    })),
    recentAuditLogs: recentLogs,
    recentImportRuns: recentImports,
  };
}

export async function listAdminProducts(params: {
  q?: string;
  visibility?: string;
  mrpStatus?: string;
  brand?: string;
  categoryId?: string;
  reviewOnly?: boolean;
  page?: number;
  pageSize?: number;
}) {
  const pageSize = Math.min(Math.max(params.pageSize ?? 25, 1), 100);
  const page = Math.max(params.page ?? 1, 1);
  const offset = (page - 1) * pageSize;

  const conds: SQL[] = [];
  if (params.q?.trim()) {
    const t = `%${params.q.trim().toLowerCase()}%`;
    conds.push(
      sql`(lower(${products.displayName}) LIKE ${t} OR lower(${products.modelCode}) LIKE ${t} OR lower(${products.sourceName}) LIKE ${t})`
    );
  }
  if (params.visibility && params.visibility !== "all") {
    conds.push(eq(products.visibility, params.visibility));
  }
  if (params.mrpStatus && params.mrpStatus !== "all") {
    conds.push(eq(products.mrpStatus, params.mrpStatus));
  }
  if (params.brand && params.brand !== "all") {
    conds.push(eq(products.brand, params.brand));
  }
  if (params.categoryId && params.categoryId !== "all") {
    conds.push(eq(products.categoryId, params.categoryId));
  }
  if (params.reviewOnly) {
    conds.push(
      sql`(${products.visibility} = 'draft' OR ${products.mrpStatus} != 'verified' OR ${products.needsReviewReason} IS NOT NULL)`
    );
  }

  const whereClause = conds.length > 0 ? and(...conds) : undefined;

  const [countRes, rows] = await Promise.all([
    db
      .select({ count: sql<number>`count(*)` })
      .from(products)
      .where(whereClause),
    db
      .select({
        id: products.id,
        slug: products.slug,
        displayName: products.displayName,
        brand: products.brand,
        modelCode: products.modelCode,
        categoryId: products.categoryId,
        categoryName: categories.name,
        mrpPaise: products.mrpPaise,
        mrpStatus: products.mrpStatus,
        mrpVerifiedAt: products.mrpVerifiedAt,
        visibility: products.visibility,
        needsReviewReason: products.needsReviewReason,
        updatedAt: products.updatedAt,
        imageCount: sql<number>`(SELECT count(*) FROM ${productImages} WHERE ${productImages.productId} = ${products.id})`,
        specCount: sql<number>`(SELECT count(*) FROM ${productSpecs} WHERE ${productSpecs.productId} = ${products.id})`,
      })
      .from(products)
      .leftJoin(categories, eq(products.categoryId, categories.id))
      .where(whereClause)
      .orderBy(
        sql`CASE WHEN ${products.needsReviewReason} IS NOT NULL THEN 0 ELSE 1 END`,
        desc(products.updatedAt)
      )
      .limit(pageSize)
      .offset(offset),
  ]);

  const total = Number(countRes[0]?.count ?? 0);
  return {
    items: rows.map((r) => ({
      ...r,
      imageCount: Number(r.imageCount),
      specCount: Number(r.specCount),
    })),
    total,
    page,
    pageSize,
    totalPages: Math.ceil(total / pageSize),
  };
}

export async function getAdminTaxonomyOptions() {
  const [cats, subs] = await Promise.all([
    db.select().from(categories).orderBy(asc(categories.sortOrder)),
    db.select().from(subcategories).orderBy(asc(subcategories.sortOrder)),
  ]);
  return { categories: cats, subcategories: subs };
}
