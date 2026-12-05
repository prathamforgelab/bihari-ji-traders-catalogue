import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { db, siteSettings } from "@/db";
import {
  assertSameOriginRequest,
  getOwnerSession,
  recordAuditLog,
} from "@/lib/auth";
import { DEFAULT_SITE_SETTINGS, getSiteSettings } from "@/lib/settings";
import { formatDisplayPhone, normalizeInternationalPhone } from "@/lib/format";

const SettingsSchema = z.object({
  storeName: z.string().min(2).max(120),
  locationText: z.string().min(2).max(200),
  streetAddress: z.string().max(300).nullable().optional(),
  publicEmail: z.string().email().max(254).nullable().optional().or(z.literal("")),
  whatsappNumber: z.string().max(30).nullable().optional(),
  callNumber: z.string().max(30).nullable().optional(),
  logoUrl: z.string().max(500).nullable().optional(),
  announcementText: z.string().min(2).max(240),
  heroTitle: z.string().min(2).max(180),
  heroSubtitle: z.string().min(2).max(500),
  heroCtaLabel: z.string().min(2).max(60),
  aboutSummary: z.string().min(2).max(800),
  businessHours: z.string().max(200).nullable().optional(),
});

export async function GET() {
  const session = await getOwnerSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const settings = await getSiteSettings();
  return NextResponse.json({ settings });
}

export async function PATCH(request: Request) {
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

  const parsed = SettingsSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const d = parsed.data;
  const rawWa = d.whatsappNumber?.trim() || "";
  const rawCall = d.callNumber?.trim() || "";

  let normalizedWa: string | null = null;
  if (rawWa) {
    const validWa = normalizeInternationalPhone(rawWa);
    if (!validWa) {
      return NextResponse.json(
        {
          error:
            "Invalid WhatsApp number. Enter a valid international number (e.g. +91 9129897487).",
        },
        { status: 400 }
      );
    }
    normalizedWa = formatDisplayPhone(validWa);
  }

  let normalizedCall: string | null = null;
  if (rawCall) {
    const validCall = normalizeInternationalPhone(rawCall);
    if (!validCall) {
      return NextResponse.json(
        {
          error:
            "Invalid telephone number. For +91 Indian numbers, include all 10 subscriber digits after +91 (e.g. +91 9129897487).",
        },
        { status: 400 }
      );
    }
    normalizedCall = formatDisplayPhone(validCall);
  }

  const nowIso = new Date().toISOString();

  const existing = await db
    .select()
    .from(siteSettings)
    .where(eq(siteSettings.id, "default"))
    .limit(1);

  const payload = {
    storeName: d.storeName.trim(),
    locationText: d.locationText.trim(),
    streetAddress: d.streetAddress?.trim() || null,
    publicEmail: d.publicEmail?.trim() || null,
    whatsappNumber: normalizedWa,
    callNumber: normalizedCall,
    logoUrl: d.logoUrl?.trim() || null,
    announcementText: d.announcementText.trim(),
    heroTitle: d.heroTitle.trim(),
    heroSubtitle: d.heroSubtitle.trim(),
    heroCtaLabel: d.heroCtaLabel.trim(),
    aboutSummary: d.aboutSummary.trim(),
    businessHours: d.businessHours?.trim() || null,
    updatedAt: nowIso,
  };

  if (existing.length === 0) {
    await db.insert(siteSettings).values({
      ...DEFAULT_SITE_SETTINGS,
      ...payload,
    });
  } else {
    await db
      .update(siteSettings)
      .set(payload)
      .where(eq(siteSettings.id, "default"));
  }

  await recordAuditLog({
    actorEmail: session.email,
    entityType: "settings",
    entityId: "default",
    action: "update_settings",
    note: "Updated storefront copy / contact configuration",
  });

  revalidatePath("/", "layout");
  revalidatePath("/about");

  return NextResponse.json({ ok: true });
}
