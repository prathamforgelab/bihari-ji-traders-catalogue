import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { db, brands } from "@/db";
import { assertSameOriginRequest, getOwnerSession, recordAuditLog } from "@/lib/auth";

const PatchBrandSchema = z.object({
  summary: z.string().trim().max(600).optional(),
  sortOrder: z.number().int().min(0).max(999).optional(),
  isVisible: z.boolean().optional(),
}).refine((data) => Object.keys(data).length > 0, "Provide at least one field to update.");

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getOwnerSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!assertSameOriginRequest(request)) {
    return NextResponse.json({ error: "Invalid request origin" }, { status: 403 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }
  const parsed = PatchBrandSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Validation failed", details: parsed.error.flatten() }, { status: 400 });
  }

  const { id } = await params;
  const rows = await db.select().from(brands).where(eq(brands.id, id)).limit(1);
  const brand = rows[0];
  if (!brand) return NextResponse.json({ error: "Brand not found" }, { status: 404 });

  const data = parsed.data;
  await db.update(brands).set({
    ...(data.summary !== undefined ? { summary: data.summary } : {}),
    ...(data.sortOrder !== undefined ? { sortOrder: data.sortOrder } : {}),
    ...(data.isVisible !== undefined ? { isVisible: data.isVisible } : {}),
    updatedAt: new Date().toISOString(),
  }).where(eq(brands.id, id));

  await recordAuditLog({
    actorEmail: session.email,
    entityType: "brand",
    entityId: id,
    action: "update_brand",
    note: brand.name,
  });

  revalidatePath("/", "layout");
  revalidatePath("/brands");
  revalidatePath("/brand/" + brand.slug);
  return NextResponse.json({ ok: true });
}
