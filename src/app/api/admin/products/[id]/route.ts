import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { and, asc, eq, ne } from "drizzle-orm";
import { z } from "zod";
import {
  db,
  products,
  productSpecs,
  productImages,
  productManuals,
} from "@/db";
import {
  assertSameOriginRequest,
  getOwnerSession,
  recordAuditLog,
} from "@/lib/auth";
import { isRegisteredBrandName } from "@/lib/brand-queries";

const PatchProductSchema = z.object({
  displayName: z.string().min(2).max(240).optional(),
  sourceName: z.string().min(2).max(240).optional(),
  brand: z.string().trim().min(2).max(100).optional(),
  modelCode: z.string().min(1).max(60).optional(),
  categoryId: z.string().min(1).optional(),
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
  inductionCompatible: z.enum(["true", "false", "unknown"]).optional(),
  powerWatts: z.number().int().nullable().optional(),
  burnerCount: z.number().int().nullable().optional(),
  packedWeight: z.string().nullable().optional(),
  cartonDimensions: z.string().nullable().optional(),
  productDimensions: z.string().nullable().optional(),
  cookingCapacityGuidance: z.string().nullable().optional(),
  suitableUsage: z.string().nullable().optional(),
  buyingGuidance: z.string().nullable().optional(),
  mrpInr: z.number().nonnegative().nullable().optional(),
  mrpStatus: z.enum(["verified", "pending", "unpublished"]).optional(),
  mrpSourceUrl: z.string().nullable().optional(),
  mrpVerifiedAt: z.string().nullable().optional(),
  confirmOfficialMrp: z.boolean().optional(),
  visibility: z.enum(["draft", "published", "hidden"]).optional(),
  isFeatured: z.boolean().optional(),
  warrantyDuration: z.string().nullable().optional(),
  warrantyText: z.string().nullable().optional(),
  warrantySourceUrl: z.string().nullable().optional(),
  needsReviewReason: z.string().nullable().optional(),
  specs: z
    .array(
      z.object({
        label: z.string().min(1),
        value: z.string().min(1),
        unit: z.string().nullable().optional(),
        sourceUrl: z.string().nullable().optional(),
        entryOrigin: z.enum(["official_source", "owner_entered"]).optional(),
      })
    )
    .optional(),
  imagesOrder: z
    .array(
      z.object({
        id: z.string(),
        sortOrder: z.number().int().nonnegative(),
        alt: z.string().min(1).optional(),
        role: z
          .enum(["primary", "alternate", "detail", "packaging", "scale"])
          .optional(),
      })
    )
    .optional(),
  removeImageIds: z.array(z.string()).optional(),
});

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getOwnerSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const rows = await db
    .select()
    .from(products)
    .where(eq(products.id, id))
    .limit(1);
  if (!rows[0]) {
    return NextResponse.json({ error: "Product not found" }, { status: 404 });
  }

  const [specs, images, manuals] = await Promise.all([
    db
      .select()
      .from(productSpecs)
      .where(eq(productSpecs.productId, id))
      .orderBy(asc(productSpecs.sortOrder)),
    db
      .select()
      .from(productImages)
      .where(eq(productImages.productId, id))
      .orderBy(asc(productImages.sortOrder)),
    db
      .select()
      .from(productManuals)
      .where(eq(productManuals.productId, id)),
  ]);

  return NextResponse.json({ product: rows[0], specs, images, manuals });
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getOwnerSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!assertSameOriginRequest(request)) {
    return NextResponse.json({ error: "Invalid request origin" }, { status: 403 });
  }

  const { id } = await params;
  const existingRows = await db
    .select()
    .from(products)
    .where(eq(products.id, id))
    .limit(1);
  const existing = existingRows[0];
  if (!existing) {
    return NextResponse.json({ error: "Product not found" }, { status: 404 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = PatchProductSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const d = parsed.data;
  if (d.brand !== undefined && !(await isRegisteredBrandName(d.brand))) {
    return NextResponse.json({ error: "Choose a brand from the registered brand list." }, { status: 400 });
  }
  const nowIso = new Date().toISOString();

  if (d.modelCode && d.modelCode.trim() !== existing.modelCode) {
    const dup = await db
      .select({ id: products.id })
      .from(products)
      .where(
        and(eq(products.modelCode, d.modelCode.trim()), ne(products.id, id))
      )
      .limit(1);
    if (dup.length > 0) {
      return NextResponse.json(
        { error: `Model code "${d.modelCode.trim()}" already belongs to another product.` },
        { status: 409 }
      );
    }
  }

  const nextMrpStatus = d.mrpStatus ?? existing.mrpStatus;
  const nextMrpPaise =
    d.mrpInr !== undefined
      ? d.mrpInr && d.mrpInr > 0
        ? Math.round(d.mrpInr * 100)
        : null
      : existing.mrpPaise;
  const nextMrpSourceUrl =
    d.mrpSourceUrl !== undefined ? d.mrpSourceUrl : existing.mrpSourceUrl;
  const nextMrpVerifiedAt =
    d.mrpVerifiedAt !== undefined ? d.mrpVerifiedAt : existing.mrpVerifiedAt;

  const mrpChangingToVerified =
    nextMrpStatus === "verified" &&
    (d.mrpStatus === "verified" ||
      d.mrpInr !== undefined ||
      d.mrpSourceUrl !== undefined);

  if (mrpChangingToVerified) {
    if (!nextMrpPaise || !nextMrpSourceUrl || !nextMrpVerifiedAt) {
      return NextResponse.json(
        {
          error:
            "Verified MRP requires a positive INR amount, an official MRP source URL, and a verification date.",
        },
        { status: 400 }
      );
    }
    if (d.mrpInr !== undefined && !d.confirmOfficialMrp) {
      return NextResponse.json(
        {
          error:
            "Please confirm that the entered price is the official manufacturer MRP.",
        },
        { status: 400 }
      );
    }
  }

  const updateFields: Partial<typeof products.$inferInsert> = {
    updatedAt: nowIso,
  };

  if (d.displayName !== undefined) updateFields.displayName = d.displayName.trim();
  if (d.sourceName !== undefined) updateFields.sourceName = d.sourceName.trim();
  if (d.brand !== undefined) updateFields.brand = d.brand;
  if (d.modelCode !== undefined) updateFields.modelCode = d.modelCode.trim();
  if (d.categoryId !== undefined) updateFields.categoryId = d.categoryId;
  if (d.subcategoryId !== undefined) updateFields.subcategoryId = d.subcategoryId;
  if (d.productType !== undefined) updateFields.productType = d.productType;
  if (d.capacityValue !== undefined) updateFields.capacityValue = d.capacityValue;
  if (d.capacityUnit !== undefined) updateFields.capacityUnit = d.capacityUnit;
  if (d.diameterCm !== undefined) updateFields.diameterCm = d.diameterCm;
  if (d.baseDiameterMm !== undefined) updateFields.baseDiameterMm = d.baseDiameterMm;
  if (d.baseThicknessMm !== undefined) updateFields.baseThicknessMm = d.baseThicknessMm;
  if (d.material !== undefined) updateFields.material = d.material;
  if (d.finish !== undefined) updateFields.finish = d.finish;
  if (d.colour !== undefined) updateFields.colour = d.colour;
  if (d.inductionCompatible !== undefined)
    updateFields.inductionCompatible = d.inductionCompatible;
  if (d.powerWatts !== undefined) updateFields.powerWatts = d.powerWatts;
  if (d.burnerCount !== undefined) updateFields.burnerCount = d.burnerCount;
  if (d.packedWeight !== undefined) updateFields.packedWeight = d.packedWeight;
  if (d.cartonDimensions !== undefined)
    updateFields.cartonDimensions = d.cartonDimensions;
  if (d.productDimensions !== undefined)
    updateFields.productDimensions = d.productDimensions;
  if (d.cookingCapacityGuidance !== undefined)
    updateFields.cookingCapacityGuidance = d.cookingCapacityGuidance;
  if (d.suitableUsage !== undefined) updateFields.suitableUsage = d.suitableUsage;
  if (d.buyingGuidance !== undefined) updateFields.buyingGuidance = d.buyingGuidance;
  if (d.mrpInr !== undefined) updateFields.mrpPaise = nextMrpPaise;
  if (d.mrpStatus !== undefined) updateFields.mrpStatus = d.mrpStatus;
  if (d.mrpSourceUrl !== undefined) updateFields.mrpSourceUrl = d.mrpSourceUrl;
  if (d.mrpVerifiedAt !== undefined) updateFields.mrpVerifiedAt = d.mrpVerifiedAt;
  if (d.visibility !== undefined) updateFields.visibility = d.visibility;
  if (d.isFeatured !== undefined) updateFields.isFeatured = d.isFeatured;
  if (d.warrantyDuration !== undefined)
    updateFields.warrantyDuration = d.warrantyDuration;
  if (d.warrantyText !== undefined) updateFields.warrantyText = d.warrantyText;
  if (d.warrantySourceUrl !== undefined)
    updateFields.warrantySourceUrl = d.warrantySourceUrl;
  if (d.needsReviewReason !== undefined)
    updateFields.needsReviewReason = d.needsReviewReason;

  await db.update(products).set(updateFields).where(eq(products.id, id));

  const auditPairs: Array<[string, string | null, string | null]> = [];
  if (d.mrpInr !== undefined && nextMrpPaise !== existing.mrpPaise) {
    auditPairs.push([
      "mrp_paise",
      String(existing.mrpPaise ?? "null"),
      String(nextMrpPaise ?? "null"),
    ]);
  }
  if (d.mrpStatus !== undefined && d.mrpStatus !== existing.mrpStatus) {
    auditPairs.push(["mrp_status", existing.mrpStatus, d.mrpStatus]);
  }
  if (d.visibility !== undefined && d.visibility !== existing.visibility) {
    auditPairs.push(["visibility", existing.visibility, d.visibility]);
  }

  for (const [field, prev, next] of auditPairs) {
    await recordAuditLog({
      actorEmail: session.email,
      entityType: "product",
      entityId: id,
      action: "update_field",
      fieldChanged: field,
      previousValue: prev,
      newValue: next,
      note: `${existing.modelCode} (${existing.displayName})`,
    });
  }

  if (d.specs !== undefined) {
    await db.delete(productSpecs).where(eq(productSpecs.productId, id));
    if (d.specs.length > 0) {
      await db.insert(productSpecs).values(
        d.specs.map((s, idx) => ({
          id: crypto.randomUUID(),
          productId: id,
          label: s.label.trim(),
          value: s.value.trim(),
          unit: s.unit?.trim() || null,
          sourceUrl: s.sourceUrl?.trim() || null,
          verifiedAt: nowIso,
          entryOrigin: s.entryOrigin ?? "owner_entered",
          sortOrder: idx,
        }))
      );
    }
    await recordAuditLog({
      actorEmail: session.email,
      entityType: "product",
      entityId: id,
      action: "update_specs",
      fieldChanged: "specs",
      newValue: `${d.specs.length} rows`,
    });
  }

  if (d.removeImageIds && d.removeImageIds.length > 0) {
    for (const imgId of d.removeImageIds) {
      await db
        .delete(productImages)
        .where(
          and(eq(productImages.id, imgId), eq(productImages.productId, id))
        );
    }
    await recordAuditLog({
      actorEmail: session.email,
      entityType: "product",
      entityId: id,
      action: "remove_images",
      fieldChanged: "images",
      previousValue: d.removeImageIds.join(","),
    });
  }

  if (d.imagesOrder && d.imagesOrder.length > 0) {
    for (const item of d.imagesOrder) {
      await db
        .update(productImages)
        .set({
          sortOrder: item.sortOrder,
          ...(item.alt ? { alt: item.alt } : {}),
          ...(item.role ? { role: item.role } : {}),
        })
        .where(
          and(eq(productImages.id, item.id), eq(productImages.productId, id))
        );
    }
    await recordAuditLog({
      actorEmail: session.email,
      entityType: "product",
      entityId: id,
      action: "reorder_images",
      fieldChanged: "images",
    });
  }

  revalidatePath("/", "layout");
  revalidatePath(`/product/${existing.slug}`);

  return NextResponse.json({ ok: true });
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getOwnerSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!assertSameOriginRequest(request)) {
    return NextResponse.json({ error: "Invalid request origin" }, { status: 403 });
  }

  let body: { confirmDelete?: boolean } = {};
  try {
    body = (await request.json()) as { confirmDelete?: boolean };
  } catch {
    // Allow missing body -> fails confirmation check
  }

  if (body.confirmDelete !== true) {
    return NextResponse.json(
      {
        error:
          "Deletion requires explicit confirmation (`confirmDelete: true`). Consider setting visibility to 'hidden' to safely archive instead.",
      },
      { status: 400 }
    );
  }

  const { id } = await params;
  const rows = await db
    .select()
    .from(products)
    .where(eq(products.id, id))
    .limit(1);
  const existing = rows[0];
  if (!existing) {
    return NextResponse.json({ error: "Product not found" }, { status: 404 });
  }

  await db.delete(products).where(eq(products.id, id));
  await recordAuditLog({
    actorEmail: session.email,
    entityType: "product",
    entityId: id,
    action: "delete_product",
    previousValue: `${existing.modelCode} (${existing.displayName})`,
  });

  revalidatePath("/", "layout");
  revalidatePath(`/product/${existing.slug}`);

  return NextResponse.json({ ok: true });
}
