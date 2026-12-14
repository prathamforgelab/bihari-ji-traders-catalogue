import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { db, products, productSpecs } from "@/db";
import {
  assertSameOriginRequest,
  getOwnerSession,
  recordAuditLog,
} from "@/lib/auth";
import { listAdminProducts } from "@/lib/admin-queries";
import { slugify } from "@/lib/format";
import { isRegisteredBrandName } from "@/lib/brand-queries";

const CreateProductSchema = z.object({
  displayName: z.string().min(2).max(240),
  sourceName: z.string().min(2).max(240).optional(),
  brand: z.string().trim().min(2).max(100),
  modelCode: z.string().min(1).max(60),
  categoryId: z.string().min(1),
  subcategoryId: z.string().nullable().optional(),
  productType: z.string().nullable().optional(),
  capacityValue: z.number().nullable().optional(),
  capacityUnit: z.string().nullable().optional(),
  diameterCm: z.number().nullable().optional(),
  baseDiameterMm: z.number().nullable().optional(),
  baseThicknessMm: z.number().nullable().optional(),
  material: z.string().nullable().optional(),
  finish: z.string().nullable().optional(),
  colour: z.string().nullable().optional(),
  inductionCompatible: z.enum(["true", "false", "unknown"]).default("unknown"),
  powerWatts: z.number().int().nullable().optional(),
  burnerCount: z.number().int().nullable().optional(),
  packedWeight: z.string().nullable().optional(),
  cartonDimensions: z.string().nullable().optional(),
  productDimensions: z.string().nullable().optional(),
  cookingCapacityGuidance: z.string().nullable().optional(),
  suitableUsage: z.string().nullable().optional(),
  buyingGuidance: z.string().nullable().optional(),
  mrpInr: z.number().positive().nullable().optional(),
  mrpStatus: z.enum(["verified", "pending", "unpublished"]).default("pending"),
  mrpSourceUrl: z.string().url().nullable().optional(),
  mrpVerifiedAt: z.string().nullable().optional(),
  confirmOfficialMrp: z.boolean().optional(),
  visibility: z.enum(["draft", "published", "hidden"]).default("draft"),
  warrantyDuration: z.string().nullable().optional(),
  warrantyText: z.string().nullable().optional(),
  warrantySourceUrl: z.string().nullable().optional(),
  specs: z
    .array(
      z.object({
        label: z.string().min(1),
        value: z.string().min(1),
        unit: z.string().nullable().optional(),
        sourceUrl: z.string().nullable().optional(),
      })
    )
    .optional(),
});

export async function GET(request: Request) {
  const session = await getOwnerSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const result = await listAdminProducts({
    q: searchParams.get("q") || undefined,
    visibility: searchParams.get("visibility") || undefined,
    mrpStatus: searchParams.get("mrpStatus") || undefined,
    brand: searchParams.get("brand") || undefined,
    categoryId: searchParams.get("categoryId") || undefined,
    reviewOnly: searchParams.get("reviewOnly") === "1",
    page: parseInt(searchParams.get("page") || "1", 10) || 1,
    pageSize: parseInt(searchParams.get("pageSize") || "25", 10) || 25,
  });

  return NextResponse.json(result);
}

export async function POST(request: Request) {
  const session = await getOwnerSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!assertSameOriginRequest(request)) {
    return NextResponse.json({ error: "Invalid request origin" }, { status: 403 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = CreateProductSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const d = parsed.data;
  if (!(await isRegisteredBrandName(d.brand))) {
    return NextResponse.json({ error: "Choose a brand from the registered brand list." }, { status: 400 });
  }
  const normalizedCode = d.modelCode.trim();

  const existingCode = await db
    .select({ id: products.id })
    .from(products)
    .where(eq(products.modelCode, normalizedCode))
    .limit(1);
  if (existingCode.length > 0) {
    return NextResponse.json(
      {
        error: `Model code "${normalizedCode}" already exists in the catalogue. Keep each model/variant separate or edit the existing product.`,
      },
      { status: 409 }
    );
  }

  if (d.mrpStatus === "verified") {
    if (!d.mrpInr || !d.mrpSourceUrl || !d.mrpVerifiedAt || !d.confirmOfficialMrp) {
      return NextResponse.json(
        {
          error:
            "Verified MRP requires amount, official source URL, verified date, and explicit official MRP confirmation.",
        },
        { status: 400 }
      );
    }
  }

  const baseSlug = slugify(`${d.displayName}-${normalizedCode}`);
  let slug = baseSlug || slugify(normalizedCode);
  const existingSlug = await db
    .select({ id: products.id })
    .from(products)
    .where(eq(products.slug, slug))
    .limit(1);
  if (existingSlug.length > 0) {
    slug = `${slug}-${Date.now().toString(36)}`;
  }

  const id = crypto.randomUUID();
  const nowIso = new Date().toISOString();

  await db.insert(products).values({
    id,
    slug,
    sourceName: d.sourceName?.trim() || `${d.displayName} (${normalizedCode})`,
    displayName: d.displayName.trim(),
    brand: d.brand,
    modelCode: normalizedCode,
    categoryId: d.categoryId,
    subcategoryId: d.subcategoryId || null,
    productType: d.productType || null,
    capacityValue: d.capacityValue ?? null,
    capacityUnit: d.capacityUnit || null,
    material: d.material || null,
    finish: d.finish || null,
    colour: d.colour || null,
    inductionCompatible: d.inductionCompatible,
    powerWatts: d.powerWatts ?? null,
    burnerCount: d.burnerCount ?? null,
    diameterCm: d.diameterCm ?? null,
    baseDiameterMm: d.baseDiameterMm ?? null,
    baseThicknessMm: d.baseThicknessMm ?? null,
    packedWeight: d.packedWeight || null,
    cartonDimensions: d.cartonDimensions || null,
    productDimensions: d.productDimensions || null,
    cookingCapacityGuidance: d.cookingCapacityGuidance || null,
    suitableUsage: d.suitableUsage || null,
    buyingGuidance: d.buyingGuidance || null,
    mrpPaise: d.mrpInr ? Math.round(d.mrpInr * 100) : null,
    mrpStatus: d.mrpStatus,
    mrpSourceUrl: d.mrpSourceUrl || null,
    mrpVerifiedAt: d.mrpVerifiedAt || null,
    warrantyDuration: d.warrantyDuration || null,
    warrantyText: d.warrantyText || null,
    warrantySourceUrl: d.warrantySourceUrl || null,
    visibility: d.visibility,
    needsReviewReason:
      d.mrpStatus !== "verified" ? "MRP pending verification" : null,
    seoTitle: `${d.displayName.trim()} (${normalizedCode}) — ${d.brand} | Bihari Ji Traders`,
    seoDescription: `Verified specifications and manufacturer MRP status for ${d.displayName.trim()} (${normalizedCode}) at Bihari Ji Traders, Kanpur Nagar.`,
    createdAt: nowIso,
    updatedAt: nowIso,
  });

  if (d.specs && d.specs.length > 0) {
    await db.insert(productSpecs).values(
      d.specs.map((s, idx) => ({
        id: crypto.randomUUID(),
        productId: id,
        label: s.label,
        value: s.value,
        unit: s.unit || null,
        sourceUrl: s.sourceUrl || null,
        verifiedAt: nowIso,
        entryOrigin: "owner_entered",
        sortOrder: idx,
      }))
    );
  }

  await recordAuditLog({
    actorEmail: session.email,
    entityType: "product",
    entityId: id,
    action: "create_product",
    newValue: JSON.stringify({
      modelCode: normalizedCode,
      displayName: d.displayName,
      visibility: d.visibility,
      mrpStatus: d.mrpStatus,
    }),
  });

  revalidatePath("/", "layout");
  revalidatePath(`/product/${slug}`);

  return NextResponse.json({ ok: true, id, slug }, { status: 201 });
}
