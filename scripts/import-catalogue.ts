import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { eq } from "drizzle-orm";
import { z } from "zod";
import {
  db,
  categories,
  subcategories,
  products,
  productSpecs,
  productImages,
  productManuals,
  siteSettings,
  importRuns,
  auditLogs,
} from "@/db";
import {
  TAXONOMY_CATEGORIES,
  TAXONOMY_SUBCATEGORIES,
  classifyOfficialProduct,
} from "@/db/taxonomy";
import { DEFAULT_SITE_SETTINGS } from "@/lib/settings";
import { resolveWarrantyForProduct } from "@/lib/warranty";
import { resolveManualsForProduct } from "@/lib/manuals";
import { slugify } from "@/lib/format";

const ManifestSpecSchema = z.object({
  label: z.string(),
  value: z.string(),
  unit: z.string().nullable().optional(),
  sourceUrl: z.string(),
  verifiedAt: z.string(),
});

const ManifestImageSchema = z.object({
  localUrl: z.string(),
  storageKey: z.string(),
  sourceUrl: z.string(),
  role: z.enum(["primary", "alternate", "detail", "packaging", "scale"]),
  exactModelMatch: z.boolean(),
  rightsBasis: z.string(),
  verifiedAt: z.string(),
  sortOrder: z.number(),
  width: z.number().nullable().optional(),
  height: z.number().nullable().optional(),
});

const ManifestProductSchema = z.object({
  modelCode: z.string().min(1),
  sourceName: z.string().min(1),
  sourceCategoryHints: z.array(z.string()).default([]),
  sourceUrl: z.string(),
  detailUrl: z.string().nullable().optional(),
  checkedAt: z.string(),
  shopMrpInr: z.number().nullable().optional(),
  detailMrpInr: z.number().nullable().optional(),
  priceListMrpInr: z.number().nullable().optional(),
  mrpSourceUrl: z.string().nullable().optional(),
  mrpConflictNote: z.string().nullable().optional(),
  guaranteeText: z.string().nullable().optional(),
  features: z.array(z.string()).default([]),
  specs: z.array(ManifestSpecSchema).default([]),
  images: z.array(ManifestImageSchema).default([]),
  rawMeta: z.record(z.unknown()).optional(),
});

const ManifestSchema = z.object({
  generatedAt: z.string(),
  sourceSummary: z.string(),
  products: z.array(ManifestProductSchema),
});

const OFFICIAL_INCLUDED_ITEMS: Record<string, string[]> = {
  "23DGP": ["3 Square Die-Cast Mini Casseroles (0.75 Litre each) with lids"],
  "23SGP": [
    "SS Tri-Ply Metro Patila 1.5 Litre (SSP15)",
    "SS Tri-Ply Metro Patila 2 Litre (SSP20)",
    "SS Tri-Ply Metro Patila 2.5 Litre (SSP25)",
  ],
  "24HAGP": [
    "Hard Anodised Frying Pan 17 cm (AF17)",
    "Hard Anodised Deep-Fry Pan 1.5 Litre with Lid (AK15S)",
    "Hard Anodised Tava 22 cm (AT22)",
  ],
  "24ICGP": [
    "Ceramic Nonstick Frying Pan 16 cm (ICF16)",
    "Ceramic Nonstick Deep Kadhai 1.75 Litre with Glass Lid (ICK175G)",
    "Ceramic Nonstick Tava 24 cm (ICT24)",
  ],
  "24NSGP": [
    "Nonstick Frying Pan 17 cm with Stainless Steel Lid (NF17S)",
    "Nonstick Stir-Fry Pan 2 Litre with Glass Lid (NDL20G)",
    "Nonstick Tava 22 cm (NT22)",
  ],
  "24STGP": ["3 Stackable SS Tri-Ply Deep Tasla Vessels with Lids"],
  ASET4: [
    "Hard Anodised Deep-Fry Pan 1.5 Litre",
    "Hard Anodised Tava 22 cm",
    "Hard Anodised Cook-n-Serve Bowl 2 Litre with Lid",
  ],
  HAGP1: [
    "Induction Hard Anodised Frying Pan 20 cm (IAF20)",
    "Induction Hard Anodised Kadhai 2 Litre with Glass Lid (IAK20G)",
    "Induction Hard Anodised Roti Tava 26 cm (IART26)",
    "Wooden Spatula",
  ],
  ICMPS: [
    "Cerenity Split Sauté Pan 20 cm",
    "Cerenity Grill Pan 21 cm",
    "Cerenity Cook-n-Serve Casserole 2.5 Litre with Glass Lid",
    "Wooden Spatula & Pair of Grips",
  ],
  IQFS: [
    "Quik Frying Pan 20 cm (IQF20)",
    "Quik Frying Pan 23 cm (IQF23)",
    "Quik Frying Pan 26 cm (IQF26)",
  ],
  IQGP1: [
    "Quik Deep Kadhai 2 Litre with Lid (IQK20S)",
    "Quik Saucepan 2 Litre with Lid (IQS20S)",
    "Quik Frying Pan 20 cm with Lid (IQF20S)",
  ],
  IQGP2: [
    "Quik Frying Pan 23 cm (IQF23)",
    "Quik Deep Kadhai 3 Litre (IQK30)",
    "Stainless Steel Lid",
    "Wooden Spatula",
    "Nonstick Scrubber",
  ],
  NSET4: [
    "Nonstick Frying Pan 20 cm with Glass Lid (NF20G)",
    "Nonstick Frying Pan 24 cm with Glass Lid (NF24G)",
    "Nonstick Stir-Fry Pan 2 Litre (NDL20)",
    "Nonstick Saucepan 3 Litre (NS30)",
    "Nonstick Curry Pan 3.25 Litre (NCP325)",
  ],
  PCWSET1: [
    "Hawkins Contura Black Pressure Cooker 3.5 Litre (CB35)",
    "Hard Anodised Tava 26 cm (AT26)",
    "Induction Hard Anodised Deep-Fry Pan 2.5 Litre (IAD25)",
  ],
  SNSGP1: [
    "Tri-Ply Shielded Nonstick Paratha Tava 24 cm (NSPT24)",
    "Tri-Ply Shielded Nonstick Deep Kadhai 2.5 Litre with Glass Lid (NSDK25G)",
    "Tri-Ply Shielded Nonstick Frying Pan 22 cm (NSF22)",
  ],
  SSET1: [
    "SS Tri-Ply Deep-Fry Pan 2.5 Litre with Glass Lid (SSD25G)",
    "SS Tri-Ply Frying Pan 24 cm (SSF24)",
    "SS Tri-Ply Tava 26 cm (SSTV26)",
  ],
  UBCGP: [
    "Aqua Baby Casserole 1.25 Litre — Square",
    "Aqua Baby Casserole 1.25 Litre — Oval",
    "Aqua Baby Casserole 1.25 Litre — Round",
  ],
  CL51: ["Two Aluminium Separator Containers"],
  CL66: ["Three Aluminium Separator Containers"],
  CL11: ["Three Aluminium Separator Containers"],
  SSTCL51: ["Two Stainless Steel Separator Containers", "Insertion & Removal Stand"],
};

function extractIncludedItems(modelCode: string, sourceName: string): string[] {
  const code = modelCode.toUpperCase();
  if (OFFICIAL_INCLUDED_ITEMS[code]) return OFFICIAL_INCLUDED_ITEMS[code];

  const containsMatch = sourceName.match(/\(contains\s+([^)]+)\)/i);
  if (containsMatch) {
    return containsMatch[1]
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
  }
  return [];
}

function extractSuitableUsage(
  features: string[],
  inductionCompatible: string,
  categorySlug: string
): string | null {
  const heatSources = features.find((f) =>
    /gas|induction|electric|halogen|ceramic|stove|heat source/i.test(f)
  );
  if (heatSources) return heatSources.trim();
  if (inductionCompatible === "true") {
    return "Suitable for domestic gas stoves and induction cooktops.";
  }
  if (categorySlug === "pressure-cookers" || categorySlug === "cookware") {
    return "Suitable for domestic gas stoves unless otherwise marked on the carton.";
  }
  return null;
}

function buildBuyingGuidance(params: {
  brand: string;
  productType: string;
  material: string | null;
  inductionCompatible: string;
  capacityValue: number | null;
  capacityUnit: string | null;
  diameterCm: number | null;
  cookingCapacityGuidance: string | null;
  warrantyDuration: string | null;
}): string {
  const parts: string[] = [];
  if (params.cookingCapacityGuidance) {
    parts.push(`${params.cookingCapacityGuidance}.`);
  } else if (params.capacityValue && params.capacityUnit) {
    parts.push(
      `${params.capacityValue} ${params.capacityUnit} capacity ${params.productType.toLowerCase()}.`
    );
  } else if (params.diameterCm) {
    parts.push(`${params.diameterCm} cm diameter ${params.productType.toLowerCase()}.`);
  }

  if (params.material) {
    parts.push(`Constructed in ${params.material}.`);
  }

  if (params.inductionCompatible === "true") {
    parts.push("Verified compatible with induction cooktops as well as gas stoves.");
  }

  if (params.warrantyDuration && !params.warrantyDuration.includes("card")) {
    parts.push(
      `Manufacturer guarantee listed as ${params.warrantyDuration} (carton card terms apply).`
    );
  }

  return parts.join(" ");
}

function cleanDisplayName(sourceName: string, modelCode: string): string {
  const escaped = modelCode.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return sourceName
    .replace(new RegExp(`\\s*\\(\\s*${escaped}\\s*\\)\\s*$`, "i"), "")
    .replace(/\s+/g, " ")
    .trim();
}

async function main() {
  const manifestPathArg = process.argv[2];
  const manifestPath = manifestPathArg
    ? path.resolve(process.cwd(), manifestPathArg)
    : path.resolve(process.cwd(), "data/manifests/hawkins-official-manifest.json");

  if (!fs.existsSync(manifestPath)) {
    throw new Error(`Manifest file not found: ${manifestPath}`);
  }

  const raw = JSON.parse(fs.readFileSync(manifestPath, "utf-8"));
  const manifest = ManifestSchema.parse(raw);

  console.log(
    `Importing ${manifest.products.length} verified records from ${manifestPath}...`
  );

  // Ensure site_settings has Bihari Ji Traders verified profile defaults
  const existingSettings = await db
    .select()
    .from(siteSettings)
    .where(eq(siteSettings.id, "default"))
    .limit(1);
  if (existingSettings.length === 0) {
    await db.insert(siteSettings).values({ ...DEFAULT_SITE_SETTINGS });
  } else {
    const cur = existingSettings[0];
    await db
      .update(siteSettings)
      .set({
        locationText: DEFAULT_SITE_SETTINGS.locationText,
        streetAddress: DEFAULT_SITE_SETTINGS.streetAddress,
        whatsappNumber: cur.whatsappNumber || DEFAULT_SITE_SETTINGS.whatsappNumber,
        callNumber: cur.callNumber || DEFAULT_SITE_SETTINGS.callNumber,
        businessHours: cur.businessHours || DEFAULT_SITE_SETTINGS.businessHours,
        aboutSummary: DEFAULT_SITE_SETTINGS.aboutSummary,
        announcementText: DEFAULT_SITE_SETTINGS.announcementText,
        heroSubtitle: DEFAULT_SITE_SETTINGS.heroSubtitle,
        updatedAt: new Date().toISOString(),
      })
      .where(eq(siteSettings.id, "default"));
  }

  // Upsert taxonomy categories & subcategories
  for (const cat of TAXONOMY_CATEGORIES) {
    const existingCat = await db
      .select()
      .from(categories)
      .where(eq(categories.id, cat.id))
      .limit(1);
    if (existingCat.length === 0) {
      await db.insert(categories).values({
        id: cat.id,
        slug: cat.slug,
        name: cat.name,
        description: cat.description,
        imageUrl: cat.imageUrl,
        sortOrder: cat.sortOrder,
        isVisible: true,
      });
    } else {
      await db
        .update(categories)
        .set({
          name: cat.name,
          description: cat.description,
          imageUrl: cat.imageUrl,
          sortOrder: cat.sortOrder,
          updatedAt: new Date().toISOString(),
        })
        .where(eq(categories.id, cat.id));
    }
  }

  for (const sub of TAXONOMY_SUBCATEGORIES) {
    const existingSub = await db
      .select()
      .from(subcategories)
      .where(eq(subcategories.id, sub.id))
      .limit(1);
    if (existingSub.length === 0) {
      await db.insert(subcategories).values({
        id: sub.id,
        categoryId: sub.categoryId,
        slug: sub.slug,
        name: sub.name,
        sortOrder: sub.sortOrder,
        isVisible: true,
      });
    }
  }

  const catSlugById = new Map(TAXONOMY_CATEGORIES.map((c) => [c.id, c.slug]));
  const subSlugById = new Map(TAXONOMY_SUBCATEGORIES.map((s) => [s.id, s.slug]));

  let insertedCount = 0;
  let updatedCount = 0;
  let flaggedCount = 0;
  const usedSlugs = new Set<string>();

  const FEATURED_CODES = new Set([
    "CL50",
    "HC30",
    "IHC30",
    "FP40",
    "FSS40",
    "MM30",
    "IMM3T",
    "QSP30",
    "SSTCL3T",
    "FIC1A1",
    "FKTA1",
    "GSFS2",
    "ICFG23G",
    "23SGP",
    "23DGP",
    "CIT24",
    "QPM15",
  ]);

  for (const entry of manifest.products) {
    const primaryImgUrl =
      entry.images[0]?.sourceUrl || entry.images[0]?.localUrl || "";
    const classified = classifyOfficialProduct({
      sourceName: entry.sourceName,
      modelCode: entry.modelCode,
      sourceCategoryHints: entry.sourceCategoryHints,
      imageUrl: primaryImgUrl,
    });

    const catSlug = catSlugById.get(classified.categoryId) || "cookware";
    const subSlug = subSlugById.get(classified.subcategoryId) || null;
    const displayName = cleanDisplayName(entry.sourceName, entry.modelCode);

    let baseSlug = slugify(`${displayName}-${entry.modelCode}`);
    if (!baseSlug) baseSlug = slugify(entry.modelCode);
    let slug = baseSlug;
    let suffix = 2;
    while (usedSlugs.has(slug)) {
      slug = `${baseSlug}-${suffix++}`;
    }
    usedSlugs.add(slug);

    let diameterCm = classified.diameterCm;
    let baseThicknessMm = classified.baseThicknessMm;
    let baseDiameterMm: number | null = null;
    let packedWeight: string | null = null;
    let cartonDimensions: string | null = null;
    let productDimensions: string | null = null;
    let cookingCapacityGuidance: string | null = null;
    let powerWatts = classified.powerWatts;
    let capacityValue = classified.capacityValue;
    let capacityUnit = classified.capacityUnit;

    for (const s of entry.specs) {
      const lbl = s.label.toLowerCase();
      const val = s.value.trim();
      if (!val || val === "-") continue;
      if (lbl.includes("diameter") && !lbl.includes("base")) {
        const m = val.match(/(\d+(?:\.\d+)?)\s*cm/i);
        if (m) diameterCm = parseFloat(m[1]);
      } else if (lbl.includes("base flat diameter") || lbl.includes("base diameter")) {
        const m = val.match(/(\d+(?:\.\d+)?)\s*mm/i);
        if (m) baseDiameterMm = parseFloat(m[1]);
      } else if (lbl.includes("thickness")) {
        const m = val.match(/(\d+(?:\.\d+)?)\s*mm/i);
        if (m) baseThicknessMm = parseFloat(m[1]);
      } else if (lbl.includes("weight in carton") || lbl.includes("packed weight")) {
        packedWeight = val;
      } else if (lbl.includes("carton dimensions")) {
        cartonDimensions = val;
      } else if (lbl.includes("product dimensions")) {
        productDimensions = val;
      } else if (lbl.includes("power consumption")) {
        const m = val.match(/(\d+)\s*w/i);
        if (m) powerWatts = parseInt(m[1], 10);
      } else if (lbl.includes("capacity") && !lbl.includes("ideal")) {
        const mLit = val.match(/(\d+(?:\.\d+)?)\s*(?:litre|l)/i);
        if (mLit && !capacityValue) {
          capacityValue = parseFloat(mLit[1]);
          capacityUnit = "Litre";
        }
      }
    }

    for (const f of entry.features) {
      if (f.toLowerCase().includes("ideal for") && f.toLowerCase().includes("person")) {
        cookingCapacityGuidance = f.trim();
        break;
      }
    }

    const reviewReasons: string[] = [];
    let mrpPaise: number | null = null;
    let mrpStatus: "verified" | "pending" | "unpublished" = "unpublished";
    const mrpSourceUrl: string | null = entry.mrpSourceUrl ?? entry.sourceUrl;
    let mrpVerifiedAt: string | null = entry.checkedAt;

    if (entry.mrpConflictNote) {
      reviewReasons.push(entry.mrpConflictNote);
    }

    const liveMrp = entry.shopMrpInr ?? null;
    const detailMrp = entry.detailMrpInr ?? null;
    const plMrp = entry.priceListMrpInr ?? null;

    if (liveMrp && liveMrp > 0) {
      if (detailMrp && detailMrp > 0 && detailMrp !== liveMrp) {
        mrpPaise = Math.round(liveMrp * 100);
        mrpStatus = "pending";
        reviewReasons.push(
          `MRP mismatch between ShopProducts (₹${liveMrp}) and BuyHawkins MRP (₹${detailMrp}); withheld pending admin review`
        );
      } else if (plMrp && plMrp > 0 && plMrp !== liveMrp) {
        mrpPaise = Math.round(liveMrp * 100);
        mrpStatus = "pending";
        reviewReasons.push(
          `MRP differs between live listing (₹${liveMrp}) and Oct 2026 Price List PDF (₹${plMrp}); review before displaying`
        );
      } else {
        mrpPaise = Math.round(liveMrp * 100);
        mrpStatus = "verified";
      }
    } else if (detailMrp && detailMrp > 0) {
      mrpPaise = Math.round(detailMrp * 100);
      mrpStatus = plMrp && plMrp !== detailMrp ? "pending" : "verified";
      if (mrpStatus === "pending") {
        reviewReasons.push(
          `MRP differs between BuyHawkins (₹${detailMrp}) and Price List PDF (₹${plMrp})`
        );
      }
    } else if (plMrp && plMrp > 0) {
      mrpPaise = Math.round(plMrp * 100);
      mrpStatus = "pending";
      reviewReasons.push("MRP sourced from Price List PDF only; verify against live listing");
    } else {
      mrpStatus = "unpublished";
      mrpVerifiedAt = null;
      reviewReasons.push("Current MRP could not be verified from official sources");
    }

    if (entry.images.length === 0) {
      reviewReasons.push("No verified exact-model image available (kept unpublished as draft)");
    }
    if (entry.specs.length === 0 && entry.features.length === 0) {
      reviewReasons.push("Detailed technical specifications unavailable on official detail page");
    }

    const warranty = resolveWarrantyForProduct({
      categorySlug: catSlug,
      brand: classified.brand,
      productName: entry.sourceName,
      detailGuaranteeText: entry.guaranteeText,
      detailSourceUrl: entry.detailUrl || entry.sourceUrl,
    });

    const manuals = resolveManualsForProduct({
      categorySlug: catSlug,
      modelCode: entry.modelCode,
      sourceName: entry.sourceName,
      subcategorySlug: subSlug,
    });

    const includedItems = extractIncludedItems(entry.modelCode, entry.sourceName);
    const suitableUsage = extractSuitableUsage(
      entry.features,
      classified.inductionCompatible,
      catSlug
    );
    const buyingGuidance = buildBuyingGuidance({
      brand: classified.brand,
      productType: classified.productType,
      material: classified.material,
      inductionCompatible: classified.inductionCompatible,
      capacityValue,
      capacityUnit,
      diameterCm,
      cookingCapacityGuidance,
      warrantyDuration: warranty?.duration ?? null,
    });

    const needsReviewReason =
      reviewReasons.length > 0 ? reviewReasons.join(" • ") : null;
    if (needsReviewReason) flaggedCount++;

    const visibility: "published" | "draft" =
      entry.images.length > 0 ? "published" : "draft";

    const seoTitle = `${displayName} (${entry.modelCode}) — ${classified.brand} | Bihari Ji Traders Kanpur`;
    const seoDescription = `Inspect verified specifications, official warranty, manuals, and manufacturer MRP for ${displayName} (Model ${entry.modelCode}) at Bihari Ji Traders, Kanpur Nagar.`;

    const existing = await db
      .select()
      .from(products)
      .where(eq(products.modelCode, entry.modelCode))
      .limit(1);

    const productId = existing[0]?.id ?? crypto.randomUUID();
    const nowIso = new Date().toISOString();

    const productPayload = {
      slug: existing[0]?.slug ?? slug,
      sourceName: entry.sourceName,
      displayName: existing[0]?.displayName ?? displayName,
      brand: classified.brand,
      modelCode: entry.modelCode,
      categoryId: classified.categoryId,
      subcategoryId: classified.subcategoryId,
      tagsJson: JSON.stringify(classified.tags),
      productType: classified.productType,
      capacityValue,
      capacityUnit,
      dimensionsJson: JSON.stringify(
        [
          productDimensions
            ? { name: "Product Dimensions (LxWxH)", value: productDimensions, unit: "" }
            : null,
          cartonDimensions
            ? { name: "Carton Dimensions (LxWxH)", value: cartonDimensions, unit: "" }
            : null,
        ].filter(Boolean)
      ),
      material: classified.material,
      finish: classified.finish,
      colour: classified.colour,
      inductionCompatible: classified.inductionCompatible,
      powerWatts,
      burnerCount: classified.burnerCount,
      diameterCm,
      baseDiameterMm,
      baseThicknessMm,
      netWeight: null,
      packedWeight,
      cartonDimensions,
      productDimensions,
      includedItemsJson: JSON.stringify(includedItems),
      cookingCapacityGuidance,
      suitableUsage,
      featuresJson: JSON.stringify(entry.features),
      buyingGuidance: existing[0]?.buyingGuidance ?? (buyingGuidance || null),
      mrpPaise,
      mrpStatus,
      mrpSourceUrl,
      mrpVerifiedAt,
      warrantyText: warranty?.text ?? null,
      warrantyDuration: warranty?.duration ?? null,
      warrantyScope: warranty?.scope ?? null,
      warrantySourceUrl: warranty?.sourceUrl ?? null,
      warrantyVerifiedAt: warranty ? entry.checkedAt : null,
      sourceUrl: entry.detailUrl || entry.sourceUrl,
      sourceCheckedAt: entry.checkedAt,
      sourceRawJson: JSON.stringify(entry),
      visibility: existing[0]?.visibility ?? visibility,
      isFeatured: existing[0]?.isFeatured ?? FEATURED_CODES.has(entry.modelCode),
      needsReviewReason,
      seoTitle: existing[0]?.seoTitle ?? seoTitle,
      seoDescription: existing[0]?.seoDescription ?? seoDescription,
      updatedAt: nowIso,
    };

    if (existing.length === 0) {
      await db.insert(products).values({
        id: productId,
        ...productPayload,
      });
      insertedCount++;
    } else {
      await db
        .update(products)
        .set(productPayload)
        .where(eq(products.id, productId));
      updatedCount++;
    }

    await db.delete(productSpecs).where(eq(productSpecs.productId, productId));
    if (entry.specs.length > 0) {
      await db.insert(productSpecs).values(
        entry.specs.map((s, idx) => ({
          id: crypto.randomUUID(),
          productId,
          label: s.label,
          value: s.value,
          unit: s.unit ?? null,
          sourceUrl: s.sourceUrl,
          verifiedAt: s.verifiedAt,
          entryOrigin: "official_source",
          sortOrder: idx,
        }))
      );
    }

    await db.delete(productImages).where(eq(productImages.productId, productId));
    if (entry.images.length > 0) {
      await db.insert(productImages).values(
        entry.images.map((img) => ({
          id: crypto.randomUUID(),
          productId,
          url: img.localUrl,
          storageKey: img.storageKey,
          alt: `${displayName} (${entry.modelCode}) — ${img.role} view`,
          role: img.role,
          exactModelMatch: img.exactModelMatch,
          sourceUrl: img.sourceUrl,
          rightsBasis: img.rightsBasis,
          verifiedAt: img.verifiedAt,
          sortOrder: img.sortOrder,
          width: img.width ?? 600,
          height: img.height ?? 600,
        }))
      );
    }

    await db.delete(productManuals).where(eq(productManuals.productId, productId));
    if (manuals.length > 0) {
      await db.insert(productManuals).values(
        manuals.map((m) => ({
          id: crypto.randomUUID(),
          productId,
          title: m.title,
          url: m.url,
          modelScope: m.modelScope,
          isSupplementaryNote: m.isSupplementaryNote,
          language: m.language,
          sourceUrl: m.sourceUrl,
          verifiedAt: entry.checkedAt,
          isLinkVerified: true,
        }))
      );
    }
  }

  await db.insert(importRuns).values({
    id: crypto.randomUUID(),
    sourceName: "Hawkins Official Manifest Import",
    sourceUrl: "https://www.hawkinscookers.com/Stores/ShopProducts.aspx?cat=all&locid=1612860",
    totalScanned: manifest.products.length,
    insertedCount,
    updatedCount,
    flaggedCount,
    summaryJson: JSON.stringify({
      manifestPath: path.relative(process.cwd(), manifestPath),
      generatedAt: manifest.generatedAt,
    }),
  });

  await db.insert(auditLogs).values({
    id: crypto.randomUUID(),
    actorEmail: "system:importer",
    entityType: "import",
    entityId: "hawkins-official-manifest",
    action: "catalog_import",
    note: `Scanned ${manifest.products.length}, inserted ${insertedCount}, updated ${updatedCount}, flagged ${flaggedCount} for review`,
  });

  console.log(
    `Import complete! Scanned: ${manifest.products.length}, Inserted: ${insertedCount}, Updated: ${updatedCount}, Flagged for review: ${flaggedCount}`
  );
  process.exit(0);
}

main().catch((err) => {
  console.error("Import failed:", err);
  process.exit(1);
});
