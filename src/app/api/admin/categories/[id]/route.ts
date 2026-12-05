import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { db, categories } from "@/db";
import {
  assertSameOriginRequest,
  getOwnerSession,
  recordAuditLog,
} from "@/lib/auth";

const PatchCategorySchema = z.object({
  name: z.string().min(2).max(120).optional(),
  description: z.string().max(600).nullable().optional(),
  sortOrder: z.number().int().min(0).max(999).optional(),
  isVisible: z.boolean().optional(),
});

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
  const rows = await db
    .select()
    .from(categories)
    .where(eq(categories.id, id))
    .limit(1);
  if (!rows[0]) {
    return NextResponse.json({ error: "Category not found" }, { status: 404 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = PatchCategorySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Validation failed" }, { status: 400 });
  }

  const d = parsed.data;
  await db
    .update(categories)
    .set({
      ...(d.name !== undefined ? { name: d.name.trim() } : {}),
      ...(d.description !== undefined ? { description: d.description?.trim() || null } : {}),
      ...(d.sortOrder !== undefined ? { sortOrder: d.sortOrder } : {}),
      ...(d.isVisible !== undefined ? { isVisible: d.isVisible } : {}),
      updatedAt: new Date().toISOString(),
    })
    .where(eq(categories.id, id));

  await recordAuditLog({
    actorEmail: session.email,
    entityType: "category",
    entityId: id,
    action: "update_category",
    note: d.name || rows[0].name,
  });

  revalidatePath("/", "layout");
  revalidatePath(`/category/${rows[0].slug}`);

  return NextResponse.json({ ok: true });
}
