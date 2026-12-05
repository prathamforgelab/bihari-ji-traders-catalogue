import { NextResponse } from "next/server";
import { and, eq, gt, isNull } from "drizzle-orm";
import { z } from "zod";
import { db, adminUsers, adminSessions, passwordResetTokens } from "@/db";
import {
  assertSameOriginRequest,
  hashPassword,
  recordAuditLog,
  sha256Hex,
} from "@/lib/auth";

const ResetSchema = z.object({
  token: z.string().min(20).max(256),
  newPassword: z.string().min(10).max(256),
});

export async function POST(request: Request) {
  if (!assertSameOriginRequest(request)) {
    return NextResponse.json({ error: "Invalid request origin" }, { status: 403 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = ResetSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Provide a valid reset token and a new password (minimum 10 characters)." },
      { status: 400 }
    );
  }

  const tokenHash = sha256Hex(parsed.data.token.trim());
  const nowIso = new Date().toISOString();

  const rows = await db
    .select()
    .from(passwordResetTokens)
    .where(
      and(
        eq(passwordResetTokens.tokenHash, tokenHash),
        isNull(passwordResetTokens.usedAt),
        gt(passwordResetTokens.expiresAt, nowIso)
      )
    )
    .limit(1);

  const resetRow = rows[0];
  if (!resetRow) {
    return NextResponse.json(
      { error: "Reset token is invalid or expired." },
      { status: 400 }
    );
  }

  const { hash, salt } = hashPassword(parsed.data.newPassword);

  await db
    .update(adminUsers)
    .set({
      passwordHash: hash,
      passwordSalt: salt,
      updatedAt: nowIso,
    })
    .where(eq(adminUsers.id, resetRow.userId));

  await db
    .update(passwordResetTokens)
    .set({ usedAt: nowIso })
    .where(eq(passwordResetTokens.id, resetRow.id));

  // Revoke all existing sessions on password change
  await db
    .delete(adminSessions)
    .where(eq(adminSessions.userId, resetRow.userId));

  const owner = await db
    .select({ email: adminUsers.email })
    .from(adminUsers)
    .where(eq(adminUsers.id, resetRow.userId))
    .limit(1);

  await recordAuditLog({
    actorEmail: owner[0]?.email ?? "owner",
    entityType: "auth",
    entityId: resetRow.userId,
    action: "password_reset_completed",
    note: "Owner password reset via one-time token; active sessions revoked",
  });

  return NextResponse.json({ ok: true });
}
