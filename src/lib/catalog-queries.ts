import {
  and,
  asc,
  desc,
  eq,
  inArray,
  isNotNull,
  sql,
  type SQL,
} from "drizzle-orm";
import {
  db,
  categories,
  subcategories,
  products,
  brands,
  productImages,
  productSpecs,
  productManuals,
  type CategoryRow,
  type SubcategoryRow,
  type ProductRow,
  type ProductImageRow,
  type ProductSpecRow,
  type ProductManualRow,
} from "@/db";
import { getBrandBySlug } from "@/lib/brand-queries";
import { getPublicModelReference, normalizeModelCode } from "@/lib/format";

function visibleBrandCondition(): SQL {
  return sql`EXISTS (
    SELECT 1 FROM ${brands}
    WHERE lower(${brands.name}) = lower(${products.brand})
      AND ${brands.isVisible} = true
  )`;
}

function visibleCategoryCondition(): SQL {
  return sql`EXISTS (
    SELECT 1 FROM ${categories}
    WHERE ${categories.id} = ${products.categoryId}
      AND ${categories.isVisible} = true
  )`;
}

export interface CatalogProductCard {
  id: string;
  slug: string;
  displayName: string;
  sourceName: string;
  brand: string;
  modelCode: string;
  categoryId: string;
  categoryName: string;
  categorySlug: string;
  subcategoryName: string | null;
  productType: string | null;
  capacityValue: number | null;
  capacityUnit: string | null;
  diameterCm: number | null;
  baseThicknessMm: number | null;
  powerWatts: number | null;
  packedWeight: string | null;
  material: string | null;
  finish: string | null;
  colour: string | null;
  inductionCompatible: string;
  mrpPaise: number | null;
  mrpStatus: string;
  isFeatured: boolean;
  primaryImageUrl: string | null;
  primaryImageAlt: string | null;
  primaryImageWidth: number | null;
  primaryImageHeight: number | null;
}

export interface CategorySummary extends CategoryRow {
  publishedCount: number;
  subcategories: Array<SubcategoryRow & { publishedCount: number }>;
}

export interface CatalogFilters {
  q?: string;
  brand?: string;
  category?: string;
  subcategory?: string;
  induction?: string;
  material?: string;
  finish?: string;
  productType?: string;
  capacityBucket?: string;
  sort?: string;
  page?: number;
  pageSize?: number;
}

export interface DynamicFacets {
  brands: Array<{ value: string; count: number }>;
  materials: Array<{ value: string; count: number }>;
  finishes: Array<{ value: string; count: number }>;
  productTypes: Array<{ value: string; count: number }>;
  inductionOptions: Array<{ value: string; count: number }>;
  hasCapacityFilter: boolean;
}

export async function getPublishedCategoriesWithCounts(): Promise<CategorySummary[]> {
  const allCats = await db
    .select()
    .from(categories)
    .where(eq(categories.isVisible, true))
    .orderBy(asc(categories.sortOrder), asc(categories.name));

  const catCountsRows = await db
    .select({
      categoryId: products.categoryId,
      count: sql<number>`count(*)`,
    })
    .from(products)
    .where(and(eq(products.visibility, "published"), visibleBrandCondition()))
    .groupBy(products.categoryId);

  const subCountsRows = await db
    .select({
      subcategoryId: products.subcategoryId,
      count: sql<number>`count(*)`,
    })
    .from(products)
    .where(
      and(
        eq(products.visibility, "published"),
        visibleBrandCondition(),
        isNotNull(products.subcategoryId)
      )
    )
    .groupBy(products.subcategoryId);

  const allSubs = await db
    .select()
    .from(subcategories)
    .where(eq(subcategories.isVisible, true))
    .orderBy(asc(subcategories.sortOrder), asc(subcategories.name));

  const catCountMap = new Map(
    catCountsRows.map((r) => [r.categoryId, Number(r.count)])
  );
  const subCountMap = new Map(
    subCountsRows.map((r) => [r.subcategoryId ?? "", Number(r.count)])
  );

  return allCats
    .map((cat) => {
      const publishedCount = catCountMap.get(cat.id) ?? 0;
      const catSubs = allSubs
        .filter((s) => s.categoryId === cat.id)
        .map((s) => ({
          ...s,
          publishedCount: subCountMap.get(s.id) ?? 0,
        }))
        .filter((s) => s.publishedCount > 0);
      return {
        ...cat,
        publishedCount,
        subcategories: catSubs,
      };
    })
    .filter((c) => c.publishedCount > 0);
}

export async function getBrandCounts(): Promise<
  Array<{ brand: string; count: number }>
> {
  const rows = await db
    .select({
      brand: products.brand,
      count: sql<number>`count(*)`,
    })
    .from(products)
    .where(
      and(
        eq(products.visibility, "published"),
        visibleBrandCondition(),
        visibleCategoryCondition()
      )
    )
    .groupBy(products.brand);
  return rows.map((r) => ({ brand: r.brand, count: Number(r.count) }));
}

function buildSearchCondition(queryRaw: string): SQL | null {
  const trimmed = queryRaw.trim();
  if (!trimmed) return null;
  const likeTerm = `%${trimmed.toLowerCase()}%`;
  const normalizedCode = normalizeModelCode(trimmed);
  const codeLike = normalizedCode ? `%${normalizedCode}%` : likeTerm;

  return sql`(
    lower(${products.displayName}) LIKE ${likeTerm}
    OR lower(${products.sourceName}) LIKE ${likeTerm}
    OR upper(replace(replace(${products.modelCode}, ' ', ''), '-', '')) LIKE ${codeLike}
    OR lower(${products.brand}) LIKE ${likeTerm}
    OR lower(coalesce(${products.material}, '')) LIKE ${likeTerm}
    OR lower(coalesce(${products.finish}, '')) LIKE ${likeTerm}
    OR lower(coalesce(${products.productType}, '')) LIKE ${likeTerm}
    OR lower(${products.tagsJson}) LIKE ${likeTerm}
  )`;
}

export async function searchCatalog(filters: CatalogFilters): Promise<{
  items: CatalogProductCard[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}> {
  const pageSize = Math.min(Math.max(filters.pageSize ?? 24, 1), 60);
  const page = Math.max(filters.page ?? 1, 1);
  const offset = (page - 1) * pageSize;

  const conditions: SQL[] = [
    eq(products.visibility, "published"),
    visibleBrandCondition(),
    visibleCategoryCondition(),
  ];

  if (filters.q) {
    const searchCond = buildSearchCondition(filters.q);
    if (searchCond) conditions.push(searchCond);
  }

  if (filters.brand) {
    const resolvedBrand = await getBrandBySlug(filters.brand);
    conditions.push(eq(products.brand, resolvedBrand?.name ?? filters.brand));
  }

  if (filters.category) {
    const catRow = await db
      .select({ id: categories.id })
      .from(categories)
      .where(and(eq(categories.slug, filters.category), eq(categories.isVisible, true)))
      .limit(1);
    if (catRow[0]) {
      conditions.push(eq(products.categoryId, catRow[0].id));
    } else {
      return { items: [], total: 0, page, pageSize, totalPages: 0 };
    }
  }

  if (filters.subcategory) {
    const subRow = await db
      .select({ id: subcategories.id })
      .from(subcategories)
      .where(
        and(eq(subcategories.slug, filters.subcategory), eq(subcategories.isVisible, true))
      )
      .limit(1);
    if (subRow[0]) {
      conditions.push(eq(products.subcategoryId, subRow[0].id));
    } else {
      return { items: [], total: 0, page, pageSize, totalPages: 0 };
    }
  }

  if (filters.induction === "true" || filters.induction === "false") {
    conditions.push(eq(products.inductionCompatible, filters.induction));
  }

  if (filters.material) {
    conditions.push(eq(products.material, filters.material));
  }

  if (filters.finish) {
    conditions.push(eq(products.finish, filters.finish));
  }

  if (filters.productType) {
    conditions.push(eq(products.productType, filters.productType));
  }

  if (filters.capacityBucket) {
    if (filters.capacityBucket === "small") {
      conditions.push(
        sql`${products.capacityUnit} = 'Litre' AND ${products.capacityValue} IS NOT NULL AND ${products.capacityValue} < 2.5`
      );
    } else if (filters.capacityBucket === "medium") {
      conditions.push(
        sql`${products.capacityUnit} = 'Litre' AND ${products.capacityValue} >= 2.5 AND ${products.capacityValue} <= 4.5`
      );
    } else if (filters.capacityBucket === "large") {
      conditions.push(
        sql`${products.capacityUnit} = 'Litre' AND ${products.capacityValue} > 4.5`
      );
    }
  }

  const whereClause = and(...conditions);

  const countRes = await db
    .select({ count: sql<number>`count(*)` })
    .from(products)
    .where(whereClause);
  const total = Number(countRes[0]?.count ?? 0);
  const totalPages = Math.ceil(total / pageSize);

  let orderByClauses: SQL[] = [
    desc(products.isFeatured),
    asc(products.brand),
    asc(products.displayName),
  ];

  switch (filters.sort) {
    case "name_asc":
      orderByClauses = [asc(products.displayName)];
      break;
    case "name_desc":
      orderByClauses = [desc(products.displayName)];
      break;
    case "brand":
      orderByClauses = [asc(products.brand), asc(products.displayName)];
      break;
    case "capacity_asc":
      orderByClauses = [
        sql`CASE WHEN ${products.capacityValue} IS NULL THEN 1 ELSE 0 END`,
        asc(products.capacityValue),
        asc(products.displayName),
      ];
      break;
    case "capacity_desc":
      orderByClauses = [
        sql`CASE WHEN ${products.capacityValue} IS NULL THEN 1 ELSE 0 END`,
        desc(products.capacityValue),
        asc(products.displayName),
      ];
      break;
    case "mrp_asc":
      orderByClauses = [
        sql`CASE WHEN ${products.mrpStatus} = 'verified' AND ${products.mrpPaise} IS NOT NULL THEN 0 ELSE 1 END`,
        asc(products.mrpPaise),
        asc(products.displayName),
      ];
      break;
    case "mrp_desc":
      orderByClauses = [
        sql`CASE WHEN ${products.mrpStatus} = 'verified' AND ${products.mrpPaise} IS NOT NULL THEN 0 ELSE 1 END`,
        desc(products.mrpPaise),
        asc(products.displayName),
      ];
      break;
  }

  const rows = await db
    .select({
      id: products.id,
      slug: products.slug,
      displayName: products.displayName,
      sourceName: products.sourceName,
      brand: products.brand,
      modelCode: products.modelCode,
      categoryId: products.categoryId,
      categoryName: categories.name,
      categorySlug: categories.slug,
      subcategoryName: subcategories.name,
      productType: products.productType,
      capacityValue: products.capacityValue,
      capacityUnit: products.capacityUnit,
      diameterCm: products.diameterCm,
      baseThicknessMm: products.baseThicknessMm,
      powerWatts: products.powerWatts,
      packedWeight: products.packedWeight,
      material: products.material,
      finish: products.finish,
      colour: products.colour,
      inductionCompatible: products.inductionCompatible,
      mrpPaise: products.mrpPaise,
      mrpStatus: products.mrpStatus,
      isFeatured: products.isFeatured,
    })
    .from(products)
    .innerJoin(categories, eq(products.categoryId, categories.id))
    .leftJoin(subcategories, eq(products.subcategoryId, subcategories.id))
    .where(whereClause)
    .orderBy(...orderByClauses)
    .limit(pageSize)
    .offset(offset);

  if (rows.length === 0) {
    return { items: [], total, page, pageSize, totalPages };
  }

  const productIds = rows.map((r) => r.id);
  const imgs = await db
    .select()
    .from(productImages)
    .where(inArray(productImages.productId, productIds))
    .orderBy(asc(productImages.sortOrder));

  const primaryImageMap = new Map<string, ProductImageRow>();
  for (const img of imgs) {
    if (!primaryImageMap.has(img.productId)) {
      primaryImageMap.set(img.productId, img);
    }
  }

  const items: CatalogProductCard[] = rows.map((r) => {
    const img = primaryImageMap.get(r.id);
    return {
      ...r,
      modelCode: getPublicModelReference(r.brand, r.modelCode) ?? "",
      primaryImageUrl: img?.url ?? null,
      primaryImageAlt: img?.alt ?? null,
      primaryImageWidth: img?.width ?? null,
      primaryImageHeight: img?.height ?? null,
    };
  });

  return { items, total, page, pageSize, totalPages };
}

export async function getDynamicFacets(params: {
  categorySlug?: string;
  brandSlug?: string;
}): Promise<DynamicFacets> {
  const conditions: SQL[] = [
    eq(products.visibility, "published"),
    visibleBrandCondition(),
    visibleCategoryCondition(),
  ];

  if (params.categorySlug) {
    const catRow = await db
      .select({ id: categories.id })
      .from(categories)
      .where(and(eq(categories.slug, params.categorySlug), eq(categories.isVisible, true)))
      .limit(1);
    if (catRow[0]) conditions.push(eq(products.categoryId, catRow[0].id));
  }

  if (params.brandSlug) {
    const resolvedBrand = await getBrandBySlug(params.brandSlug);
    if (resolvedBrand) conditions.push(eq(products.brand, resolvedBrand.name));
  }

  const whereClause = and(...conditions);

  const [brandRows, matRows, finRows, typeRows, indRows, capRow] =
    await Promise.all([
      db
        .select({ value: products.brand, count: sql<number>`count(*)` })
        .from(products)
        .where(whereClause)
        .groupBy(products.brand)
        .orderBy(desc(sql`count(*)`)),
      db
        .select({ value: products.material, count: sql<number>`count(*)` })
        .from(products)
        .where(and(whereClause, isNotNull(products.material)))
        .groupBy(products.material)
        .orderBy(desc(sql`count(*)`)),
      db
        .select({ value: products.finish, count: sql<number>`count(*)` })
        .from(products)
        .where(and(whereClause, isNotNull(products.finish)))
        .groupBy(products.finish)
        .orderBy(desc(sql`count(*)`)),
      db
        .select({ value: products.productType, count: sql<number>`count(*)` })
        .from(products)
        .where(and(whereClause, isNotNull(products.productType)))
        .groupBy(products.productType)
        .orderBy(desc(sql`count(*)`)),
      db
        .select({
          value: products.inductionCompatible,
          count: sql<number>`count(*)`,
        })
        .from(products)
        .where(whereClause)
        .groupBy(products.inductionCompatible),
      db
        .select({ count: sql<number>`count(*)` })
        .from(products)
        .where(
          and(
            whereClause,
            eq(products.capacityUnit, "Litre"),
            isNotNull(products.capacityValue)
          )
        ),
    ]);

  return {
    brands: brandRows.map((r) => ({ value: r.value, count: Number(r.count) })),
    materials: matRows
      .filter((r): r is { value: string; count: number } => Boolean(r.value))
      .map((r) => ({ value: r.value, count: Number(r.count) })),
    finishes: finRows
      .filter((r): r is { value: string; count: number } => Boolean(r.value))
      .map((r) => ({ value: r.value, count: Number(r.count) })),
    productTypes: typeRows
      .filter((r): r is { value: string; count: number } => Boolean(r.value))
      .map((r) => ({ value: r.value, count: Number(r.count) })),
    inductionOptions: indRows
      .filter((r) => r.value === "true")
      .map((r) => ({ value: r.value, count: Number(r.count) })),
    hasCapacityFilter: Number(capRow[0]?.count ?? 0) >= 3,
  };
}

export interface ProductDetailData {
  product: ProductRow;
  category: CategoryRow;
  subcategory: SubcategoryRow | null;
  images: ProductImageRow[];
  specs: ProductSpecRow[];
  manuals: ProductManualRow[];
  relatedProducts: CatalogProductCard[];
}

export async function getPublishedProductBySlug(
  slug: string,
  includeDraftForAdmin = false
): Promise<ProductDetailData | null> {
  const whereCond = includeDraftForAdmin
    ? eq(products.slug, slug)
    : and(eq(products.slug, slug), eq(products.visibility, "published"), visibleBrandCondition());

  const rows = await db
    .select()
    .from(products)
    .where(whereCond)
    .limit(1);

  const product = rows[0];
  if (!product) return null;

  const [catRows, subRows, images, specs, manuals] = await Promise.all([
    db
      .select()
      .from(categories)
      .where(
        includeDraftForAdmin
          ? eq(categories.id, product.categoryId)
          : and(eq(categories.id, product.categoryId), eq(categories.isVisible, true))
      )
      .limit(1),
    product.subcategoryId
      ? db
          .select()
          .from(subcategories)
          .where(eq(subcategories.id, product.subcategoryId))
          .limit(1)
      : Promise.resolve([]),
    db
      .select()
      .from(productImages)
      .where(eq(productImages.productId, product.id))
      .orderBy(asc(productImages.sortOrder)),
    db
      .select()
      .from(productSpecs)
      .where(eq(productSpecs.productId, product.id))
      .orderBy(asc(productSpecs.sortOrder)),
    db
      .select()
      .from(productManuals)
      .where(eq(productManuals.productId, product.id)),
  ]);

  const category = catRows[0];
  if (!category) return null;

  const relatedRaw = await db
    .select({
      id: products.id,
      slug: products.slug,
      displayName: products.displayName,
      sourceName: products.sourceName,
      brand: products.brand,
      modelCode: products.modelCode,
      categoryId: products.categoryId,
      categoryName: categories.name,
      categorySlug: categories.slug,
      subcategoryName: subcategories.name,
      productType: products.productType,
      capacityValue: products.capacityValue,
      capacityUnit: products.capacityUnit,
      diameterCm: products.diameterCm,
      baseThicknessMm: products.baseThicknessMm,
      powerWatts: products.powerWatts,
      packedWeight: products.packedWeight,
      material: products.material,
      finish: products.finish,
      colour: products.colour,
      inductionCompatible: products.inductionCompatible,
      mrpPaise: products.mrpPaise,
      mrpStatus: products.mrpStatus,
      isFeatured: products.isFeatured,
    })
    .from(products)
    .innerJoin(categories, eq(products.categoryId, categories.id))
    .leftJoin(subcategories, eq(products.subcategoryId, subcategories.id))
    .where(
      and(
        eq(products.visibility, "published"),
        visibleBrandCondition(),
        visibleCategoryCondition(),
        eq(products.categoryId, product.categoryId),
        sql`${products.id} != ${product.id}`
      )
    )
    .orderBy(
      sql`CASE WHEN ${products.subcategoryId} = ${product.subcategoryId ?? ""} THEN 0 ELSE 1 END`,
      sql`CASE WHEN ${products.brand} = ${product.brand} THEN 0 ELSE 1 END`,
      asc(products.capacityValue),
      asc(products.displayName)
    )
    .limit(4);

  let relatedProducts: CatalogProductCard[] = [];
  if (relatedRaw.length > 0) {
    const relImgs = await db
      .select()
      .from(productImages)
      .where(
        inArray(
          productImages.productId,
          relatedRaw.map((r) => r.id)
        )
      )
      .orderBy(asc(productImages.sortOrder));
    const relImgMap = new Map<string, ProductImageRow>();
    for (const img of relImgs) {
      if (!relImgMap.has(img.productId)) relImgMap.set(img.productId, img);
    }
    relatedProducts = relatedRaw.map((r) => {
      const img = relImgMap.get(r.id);
      return {
        ...r,
        modelCode: getPublicModelReference(r.brand, r.modelCode) ?? "",
        primaryImageUrl: img?.url ?? null,
        primaryImageAlt: img?.alt ?? null,
        primaryImageWidth: img?.width ?? null,
        primaryImageHeight: img?.height ?? null,
      };
    });
  }

  return {
    product,
    category,
    subcategory: subRows[0] ?? null,
    images,
    specs,
    manuals,
    relatedProducts,
  };
}

export interface LiveBasketCatalogItem {
  id: string;
  slug: string;
  displayName: string;
  brand: string;
  modelCode: string;
  imageUrl: string | null;
  mrpPaise: number | null;
  mrpStatus: string;
}

/**
 * Look up currently published public products for basket reconciliation.
 * Hidden, draft, or deleted products (or those in hidden brands/categories) are omitted.
 */
export async function getPublishedBasketItemsByIds(
  ids: string[]
): Promise<LiveBasketCatalogItem[]> {
  const uniqueIds = Array.from(
    new Set(ids.map((id) => id.trim()).filter((id) => id.length > 0 && id.length <= 128))
  ).slice(0, 100);

  if (uniqueIds.length === 0) return [];

  const rows = await db
    .select({
      id: products.id,
      slug: products.slug,
      displayName: products.displayName,
      brand: products.brand,
      modelCode: products.modelCode,
      mrpPaise: products.mrpPaise,
      mrpStatus: products.mrpStatus,
    })
    .from(products)
    .innerJoin(categories, eq(products.categoryId, categories.id))
    .where(
      and(
        inArray(products.id, uniqueIds),
        eq(products.visibility, "published"),
        eq(categories.isVisible, true),
        visibleBrandCondition()
      )
    );

  if (rows.length === 0) return [];

  const imgs = await db
    .select()
    .from(productImages)
    .where(
      inArray(
        productImages.productId,
        rows.map((r) => r.id)
      )
    )
    .orderBy(asc(productImages.sortOrder));

  const primaryImageMap = new Map<string, string>();
  for (const img of imgs) {
    if (!primaryImageMap.has(img.productId)) {
      primaryImageMap.set(img.productId, img.url);
    }
  }

  return rows.map((row) => ({
    id: row.id,
    slug: row.slug,
    displayName: row.displayName,
    brand: row.brand,
    modelCode: getPublicModelReference(row.brand, row.modelCode) ?? "",
    imageUrl: primaryImageMap.get(row.id) ?? null,
    mrpPaise: row.mrpPaise,
    mrpStatus: row.mrpStatus,
  }));
}
