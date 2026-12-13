import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { desc, eq, or, sql } from "drizzle-orm";
import { z } from "zod";
import { db, brands } from "@/db";
import { assertSameOriginRequest, getOwnerSession, recordAuditLog } from "@/lib/auth";
import { slugify } from "@/lib/format";

const CreateBrandSchema = z.object({
  name: z.string().trim().min(2).max(100),
  summary: z.string().trim().max(600).default(""),
  sortOrder: z.number().int().min(0).max(999).optional(),
  isVisible: z.boolean().default(true),
});

export async function POST(request: Request) {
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

  const parsed = CreateBrandSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Validation failed", details: parsed.error.flatten() }, { status: 400 });
  }

  const data = parsed.data;
  const slug = slugify(data.name);
  if (!slug || slug.length > 100) {
    return NextResponse.json({ error: "Enter a brand name that can form a URL slug." }, { status: 400 });
  }

  const duplicate = await db
    .select({ id: brands.id })
    .from(brands)
    .where(or(eq(brands.slug, slug), sql`lower(${brands.name}) = ${data.name.toLowerCase()}`))
    .limit(1);
  if (duplicate.length) {
    return NextResponse.json({ error: "A brand with this name or URL already exists." }, { status: 409 });
  }

  let sortOrder = data.sortOrder;
  if (sortOrder === undefined) {
    const last = await db.select({ sortOrder: brands.sortOrder }).from(brands).orderBy(desc(brands.sortOrder)).limit(1);
    sortOrder = (last[0]?.sortOrder ?? 0) + 1;
  }

  const id = crypto.randomUUID();
  await db.insert(brands).values({ id, slug, name: data.name, summary: data.summary, sortOrder, isVisible: data.isVisible });
  await recordAuditLog({
    actorEmail: session.email,
    entityType: "brand",
    entityId: id,
    action: "create_brand",
    newValue: JSON.stringify({ name: data.name, slug }),
  });

  revalidatePath("/", "layout");
  revalidatePath("/brands");
  revalidatePath("/brand/" + slug);
  return NextResponse.json({ ok: true, id, slug }, { status: 201 });
}
