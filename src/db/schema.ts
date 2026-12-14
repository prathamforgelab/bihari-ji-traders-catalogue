import { sql } from "drizzle-orm";
import {
  boolean,
  doublePrecision,
  index,
  integer,
  pgTable,
  text,
  uniqueIndex,
} from "drizzle-orm/pg-core";

export const brands = pgTable(
  "brands",
  {
    id: text("id").primaryKey(),
    slug: text("slug").notNull().unique(),
    name: text("name").notNull(),
    summary: text("summary").notNull().default(""),
    sortOrder: integer("sort_order").notNull().default(0),
    isVisible: boolean("is_visible").notNull().default(true),
    createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP::text`),
    updatedAt: text("updated_at").notNull().default(sql`CURRENT_TIMESTAMP::text`),
  },
  (table) => [
    uniqueIndex("idx_brands_name_lower").on(sql`lower(${table.name})`),
    index("idx_brands_visible_sort").on(table.isVisible, table.sortOrder),
  ]
);

export const categories = pgTable("categories", {
  id: text("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  description: text("description"),
  imageUrl: text("image_url"),
  sortOrder: integer("sort_order").notNull().default(0),
  isVisible: boolean("is_visible").notNull().default(true),
  createdAt: text("created_at")
    .notNull()
    .default(sql`CURRENT_TIMESTAMP::text`),
  updatedAt: text("updated_at")
    .notNull()
    .default(sql`CURRENT_TIMESTAMP::text`),
});

export const subcategories = pgTable(
  "subcategories",
  {
    id: text("id").primaryKey(),
    categoryId: text("category_id")
      .notNull()
      .references(() => categories.id, { onDelete: "cascade" }),
    slug: text("slug").notNull().unique(),
    name: text("name").notNull(),
    description: text("description"),
    sortOrder: integer("sort_order").notNull().default(0),
    isVisible: boolean("is_visible").notNull().default(true),
  },
  (table) => [index("idx_subcategories_category").on(table.categoryId)]
);

export const products = pgTable(
  "products",
  {
    id: text("id").primaryKey(),
    slug: text("slug").notNull().unique(),
    sourceName: text("source_name").notNull(),
    displayName: text("display_name").notNull(),
    brand: text("brand").notNull(), // Hawkins | Futura | Miss Mary | Quik | Other/Unbranded
    modelCode: text("model_code").notNull(),
    categoryId: text("category_id")
      .notNull()
      .references(() => categories.id),
    subcategoryId: text("subcategory_id").references(() => subcategories.id),
    tagsJson: text("tags_json").notNull().default("[]"),
    productType: text("product_type"),

    capacityValue: doublePrecision("capacity_value"),
    capacityUnit: text("capacity_unit"),
    dimensionsJson: text("dimensions_json").notNull().default("[]"),
    material: text("material"),
    finish: text("finish"),
    colour: text("colour"),
    inductionCompatible: text("induction_compatible").notNull().default("unknown"), // true | false | unknown

    powerWatts: integer("power_watts"),
    burnerCount: integer("burner_count"),
    diameterCm: doublePrecision("diameter_cm"),
    baseDiameterMm: doublePrecision("base_diameter_mm"),
    baseThicknessMm: doublePrecision("base_thickness_mm"),
    netWeight: text("net_weight"),
    packedWeight: text("packed_weight"),
    cartonDimensions: text("carton_dimensions"),
    productDimensions: text("product_dimensions"),
    includedItemsJson: text("included_items_json").notNull().default("[]"),
    cookingCapacityGuidance: text("cooking_capacity_guidance"),
    suitableUsage: text("suitable_usage"),
    featuresJson: text("features_json").notNull().default("[]"),
    buyingGuidance: text("buying_guidance"),

    mrpPaise: integer("mrp_paise"), // minor units (INR * 100), null when unknown
    mrpStatus: text("mrp_status").notNull().default("pending"), // verified | pending | unpublished
    mrpSourceUrl: text("mrp_source_url"),
    mrpVerifiedAt: text("mrp_verified_at"),

    warrantyText: text("warranty_text"),
    warrantyDuration: text("warranty_duration"),
    warrantyScope: text("warranty_scope"),
    warrantySourceUrl: text("warranty_source_url"),
    warrantyVerifiedAt: text("warranty_verified_at"),

    sourceUrl: text("source_url"),
    sourceCheckedAt: text("source_checked_at"),
    sourceRawJson: text("source_raw_json"),

    visibility: text("visibility").notNull().default("draft"), // draft | published | hidden
    isFeatured: boolean("is_featured").notNull().default(false),
    needsReviewReason: text("needs_review_reason"),

    seoTitle: text("seo_title"),
    seoDescription: text("seo_description"),
    canonicalUrl: text("canonical_url"),

    createdAt: text("created_at")
      .notNull()
      .default(sql`CURRENT_TIMESTAMP::text`),
    updatedAt: text("updated_at")
      .notNull()
      .default(sql`CURRENT_TIMESTAMP::text`),
  },
  (table) => [
    uniqueIndex("idx_products_model_code").on(table.modelCode),
    index("idx_products_brand").on(table.brand),
    index("idx_products_category").on(table.categoryId),
    index("idx_products_subcategory").on(table.subcategoryId),
    index("idx_products_visibility").on(table.visibility),
    index("idx_products_mrp_status").on(table.mrpStatus),
  ]
);

export const productSpecs = pgTable(
  "product_specs",
  {
    id: text("id").primaryKey(),
    productId: text("product_id")
      .notNull()
      .references(() => products.id, { onDelete: "cascade" }),
    label: text("label").notNull(),
    value: text("value").notNull(),
    unit: text("unit"),
    sourceUrl: text("source_url"),
    verifiedAt: text("verified_at"),
    entryOrigin: text("entry_origin").notNull().default("official_source"), // official_source | owner_entered
    sortOrder: integer("sort_order").notNull().default(0),
  },
  (table) => [index("idx_specs_product").on(table.productId)]
);

export const productImages = pgTable(
  "product_images",
  {
    id: text("id").primaryKey(),
    productId: text("product_id")
      .notNull()
      .references(() => products.id, { onDelete: "cascade" }),
    url: text("url").notNull(),
    storageKey: text("storage_key").notNull(),
    alt: text("alt").notNull(),
    role: text("role").notNull().default("primary"), // primary | alternate | detail | packaging | scale
    exactModelMatch: boolean("exact_model_match").notNull().default(true),
    sourceUrl: text("source_url"),
    rightsBasis: text("rights_basis").notNull(),
    verifiedAt: text("verified_at"),
    sortOrder: integer("sort_order").notNull().default(0),
    width: integer("width"),
    height: integer("height"),
  },
  (table) => [index("idx_images_product").on(table.productId)]
);

export const productManuals = pgTable(
  "product_manuals",
  {
    id: text("id").primaryKey(),
    productId: text("product_id")
      .notNull()
      .references(() => products.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    url: text("url").notNull(),
    modelScope: text("model_scope"),
    isSupplementaryNote: boolean("is_supplementary_note")
      .notNull()
      .default(false),
    language: text("language").notNull().default("English"),
    sourceUrl: text("source_url"),
    verifiedAt: text("verified_at"),
    isLinkVerified: boolean("is_link_verified").notNull().default(true),
  },
  (table) => [index("idx_manuals_product").on(table.productId)]
);

export const siteSettings = pgTable("site_settings", {
  id: text("id").primaryKey(), // 'default'
  storeName: text("store_name").notNull().default("Bihari Ji Traders"),
  locationText: text("location_text")
    .notNull()
    .default(
      "69/228, Danakhori, Bhusatoli, Kanpur Nagar, Uttar Pradesh, India"
    ),
  streetAddress: text("street_address").default(
    "69/228, Danakhori, Bhusatoli, Kanpur Nagar, Uttar Pradesh, India"
  ),
  publicEmail: text("public_email"),
  whatsappNumber: text("whatsapp_number").default("+91 9129897487"),
  callNumber: text("call_number").default("+91 9129897487"),
  logoUrl: text("logo_url"),
  announcementText: text("announcement_text")
    .notNull()
    .default(
      "Bihari Ji Traders — Official Hawkins, Futura, Miss Mary & Quik Product Catalogue • Kanpur Nagar"
    ),
  heroTitle: text("hero_title")
    .notNull()
    .default("Explore the Complete Hawkins Kitchen Range"),
  heroSubtitle: text("hero_subtitle")
    .notNull()
    .default(
      "Browse pressure cookers, cookware, kitchen electricals, gas stoves, glassware, and genuine spare parts with verified specifications, official MRP, and product manuals."
    ),
  heroCtaLabel: text("hero_cta_label").notNull().default("Explore catalogue"),
  aboutSummary: text("about_summary")
    .notNull()
    .default(
      "Bihari Ji Traders (69/228, Danakhori, Bhusatoli, Kanpur Nagar, Uttar Pradesh) serves household cooks and dealers with the complete product catalogue from Hawkins Cookers Limited."
    ),
  businessHours: text("business_hours").default("12 PM – 10 PM"),
  updatedAt: text("updated_at")
    .notNull()
    .default(sql`CURRENT_TIMESTAMP::text`),
});

export const adminUsers = pgTable("admin_users", {
  id: text("id").primaryKey(),
  email: text("email").notNull().unique(),
  name: text("name").notNull().default("Store Owner"),
  passwordHash: text("password_hash"),
  passwordSalt: text("password_salt"),
  googleSub: text("google_sub"),
  role: text("role").notNull().default("owner"),
  createdAt: text("created_at")
    .notNull()
    .default(sql`CURRENT_TIMESTAMP::text`),
  updatedAt: text("updated_at")
    .notNull()
    .default(sql`CURRENT_TIMESTAMP::text`),
  lastLoginAt: text("last_login_at"),
});

export const adminSessions = pgTable(
  "admin_sessions",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => adminUsers.id, { onDelete: "cascade" }),
    tokenHash: text("token_hash").notNull().unique(),
    expiresAt: text("expires_at").notNull(),
    createdAt: text("created_at")
      .notNull()
      .default(sql`CURRENT_TIMESTAMP::text`),
    userAgent: text("user_agent"),
    ipAddress: text("ip_address"),
  },
  (table) => [index("idx_sessions_user").on(table.userId)]
);

export const passwordResetTokens = pgTable("password_reset_tokens", {
  id: text("id").primaryKey(),
  userId: text("user_id")
    .notNull()
    .references(() => adminUsers.id, { onDelete: "cascade" }),
  tokenHash: text("token_hash").notNull().unique(),
  expiresAt: text("expires_at").notNull(),
  usedAt: text("used_at"),
  createdAt: text("created_at")
    .notNull()
    .default(sql`CURRENT_TIMESTAMP::text`),
});

export const auditLogs = pgTable(
  "audit_logs",
  {
    id: text("id").primaryKey(),
    actorEmail: text("actor_email").notNull(),
    entityType: text("entity_type").notNull(),
    entityId: text("entity_id").notNull(),
    action: text("action").notNull(),
    fieldChanged: text("field_changed"),
    previousValue: text("previous_value"),
    newValue: text("new_value"),
    note: text("note"),
    createdAt: text("created_at")
      .notNull()
      .default(sql`CURRENT_TIMESTAMP::text`),
  },
  (table) => [
    index("idx_audit_entity").on(table.entityType, table.entityId),
    index("idx_audit_created").on(table.createdAt),
  ]
);

export const importRuns = pgTable("import_runs", {
  id: text("id").primaryKey(),
  sourceName: text("source_name").notNull(),
  sourceUrl: text("source_url").notNull(),
  totalScanned: integer("total_scanned").notNull().default(0),
  insertedCount: integer("inserted_count").notNull().default(0),
  updatedCount: integer("updated_count").notNull().default(0),
  flaggedCount: integer("flagged_count").notNull().default(0),
  summaryJson: text("summary_json").notNull().default("{}"),
  createdAt: text("created_at")
    .notNull()
    .default(sql`CURRENT_TIMESTAMP::text`),
});

export type BrandRow = typeof brands.$inferSelect;
export type CategoryRow = typeof categories.$inferSelect;
export type SubcategoryRow = typeof subcategories.$inferSelect;
export type ProductRow = typeof products.$inferSelect;
export type ProductSpecRow = typeof productSpecs.$inferSelect;
export type ProductImageRow = typeof productImages.$inferSelect;
export type ProductManualRow = typeof productManuals.$inferSelect;
export type SiteSettingsRow = typeof siteSettings.$inferSelect;
export type AuditLogRow = typeof auditLogs.$inferSelect;
