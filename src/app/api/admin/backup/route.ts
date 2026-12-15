import { NextResponse } from "next/server";
import {
  db,
  brands,
  categories,
  subcategories,
  products,
  productSpecs,
  productImages,
  productManuals,
  siteSettings,
  auditLogs,
  importRuns,
} from "@/db";
import { getOwnerSession, recordAuditLog } from "@/lib/auth";

export async function GET() {
  const session = await getOwnerSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const [
    brandRows,
    cats,
    subs,
    prods,
    specs,
    imgs,
    mans,
    settings,
    logs,
    imports,
  ] = await Promise.all([
    db.select().from(brands),
    db.select().from(categories),
    db.select().from(subcategories),
    db.select().from(products),
    db.select().from(productSpecs),
    db.select().from(productImages),
    db.select().from(productManuals),
    db.select().from(siteSettings),
    db.select().from(auditLogs),
    db.select().from(importRuns),
  ]);

  await recordAuditLog({
    actorEmail: session.email,
    entityType: "import",
    entityId: "backup-export",
    action: "export_backup",
    note: `Exported JSON backup (${prods.length} products, ${brandRows.length} brands)`,
  });

  const payload = {
    exportedAt: new Date().toISOString(),
    exportedBy: session.email,
    brands: brandRows,
    categories: cats,
    subcategories: subs,
    products: prods,
    productSpecs: specs,
    productImages: imgs,
    productManuals: mans,
    siteSettings: settings,
    auditLogs: logs,
    importRuns: imports,
  };

  const dateTag = new Date().toISOString().slice(0, 10);
  return new NextResponse(JSON.stringify(payload, null, 2), {
    status: 200,
    headers: {
      "Content-Type": "application/json",
      "Content-Disposition": `attachment; filename="bihariji-catalogue-backup-${dateTag}.json"`,
    },
  });
}
