import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { db, adminUsers } from "@/db";
import {
  SESSION_COOKIE_NAME,
  assertSameOriginRequest,
  createOwnerSession,
  isOwnerEmailAllowed,
  recordAuditLog,
  verifyPassword,
} from "@/lib/auth";

const LoginSchema = z.object({
  email: z.string().email().max(254),
  password: z.string().min(1).max(256),
});

// Simple per-process sliding window rate limit for owner login attempts
const loginAttempts = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(key: string): boolean {
  const now = Date.now();
  const entry = loginAttempts.get(key);
  if (!entry || entry.resetAt < now) {
    loginAttempts.set(key, { count: 1, resetAt: now + 15 * 60 * 1000 });
    return true;
  }
  if (entry.count >= 12) return false;
  entry.count += 1;
  return true;
}

export async function POST(request: Request) {
  if (!assertSameOriginRequest(request)) {
    return NextResponse.json({ error: "Invalid request origin" }, { status: 403 });
  }

  const clientIp =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (!checkRateLimit(clientIp)) {
    return NextResponse.json(
      { error: "Too many sign-in attempts. Please wait 15 minutes and try again." },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = LoginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please enter a valid email and password." },
      { status: 400 }
    );
  }

  const email = parsed.data.email.trim().toLowerCase();
  if (!isOwnerEmailAllowed(email)) {
    return NextResponse.json(
      { error: "Invalid email or password." },
      { status: 401 }
    );
  }

  const rows = await db
    .select()
    .from(adminUsers)
    .where(eq(adminUsers.email, email))
    .limit(1);

  const user = rows[0];
  if (!user || user.role !== "owner") {
    return NextResponse.json(
      { error: "Invalid email or password." },
      { status: 401 }
    );
  }

  const valid = verifyPassword(
    parsed.data.password,
    user.passwordHash,
    user.passwordSalt
  );
  if (!valid) {
    await recordAuditLog({
      actorEmail: email,
      entityType: "auth",
      entityId: user.id,
      action: "login_failed",
      note: "Incorrect password attempt",
    });
    return NextResponse.json(
      { error: "Invalid email or password." },
      { status: 401 }
    );
  }

  const { token, expiresAt } = await createOwnerSession({
    userId: user.id,
    email: user.email,
    userAgent: request.headers.get("user-agent"),
    ipAddress: clientIp,
  });

  await recordAuditLog({
    actorEmail: user.email,
    entityType: "auth",
    entityId: user.id,
    action: "login_password",
    note: "Owner signed in with email and password",
  });

  const response = NextResponse.json({ ok: true, email: user.email });
  response.cookies.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: expiresAt,
  });
  return response;
}
