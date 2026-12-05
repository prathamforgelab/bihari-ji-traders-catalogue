import { NextResponse } from "next/server";
import { desc } from "drizzle-orm";
import { db, auditLogs } from "@/db";
import { getOwnerSession } from "@/lib/auth";

export async function GET() {
  const session = await getOwnerSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const rows = await db
    .select()
    .from(auditLogs)
    .orderBy(desc(auditLogs.createdAt))
    .limit(100);
  return NextResponse.json({ logs: rows });
}
