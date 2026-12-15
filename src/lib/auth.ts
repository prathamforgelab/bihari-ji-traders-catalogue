import crypto from "node:crypto";
import { cookies } from "next/headers";
import { eq, and, gt } from "drizzle-orm";
import { SignJWT, jwtVerify } from "jose";
import { db, adminUsers, adminSessions, auditLogs } from "@/db";

export const SESSION_COOKIE_NAME = "bjt_owner_session";
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

function getSessionSecretBytes(): Uint8Array {
  const secret = process.env.SESSION_SECRET?.trim();
  if (!secret || secret.length < 16) {
    if (process.env.NODE_ENV === "production") {
      throw new Error(
        "SESSION_SECRET must be set to at least 16 characters in production."
      );
    }
    // Ephemeral dev fallback derived per process if SESSION_SECRET is unset in dev
    return new TextEncoder().encode(
      process.env.__DEV_EPHEMERAL_SECRET ??
        (process.env.__DEV_EPHEMERAL_SECRET = crypto
          .randomBytes(32)
          .toString("hex"))
    );
  }
  return new TextEncoder().encode(secret);
}

export function hashPassword(password: string, existingSalt?: string): {
  hash: string;
  salt: string;
} {
  const salt = existingSalt || crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return { hash: derived, salt };
}

export function verifyPassword(
  password: string,
  storedHash: string | null,
  storedSalt: string | null
): boolean {
  if (!storedHash || !storedSalt) return false;
  const { hash } = hashPassword(password, storedSalt);
  const a = Buffer.from(hash, "hex");
  const b = Buffer.from(storedHash, "hex");
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export function sha256Hex(value: string): string {
  return crypto.createHash("sha256").update(value).digest("hex");
}

export function getAllowedOwnerEmail(): string | null {
  const email = process.env.OWNER_EMAIL?.trim().toLowerCase();
  return email || null;
}

export function isOwnerEmailAllowed(email: string): boolean {
  const configured = getAllowedOwnerEmail();
  return Boolean(configured && email.trim().toLowerCase() === configured);
}

export async function createOwnerSession(params: {
  userId: string;
  email: string;
  userAgent?: string | null;
  ipAddress?: string | null;
}): Promise<{ token: string; expiresAt: Date }> {
  const sessionId = crypto.randomUUID();
  const rawJti = crypto.randomBytes(24).toString("hex");
  const expiresAt = new Date(Date.now() + SESSION_TTL_SECONDS * 1000);

  await db.insert(adminSessions).values({
    id: sessionId,
    userId: params.userId,
    tokenHash: sha256Hex(rawJti),
    expiresAt: expiresAt.toISOString(),
    userAgent: params.userAgent ?? null,
    ipAddress: params.ipAddress ?? null,
  });

  await db
    .update(adminUsers)
    .set({ lastLoginAt: new Date().toISOString() })
    .where(eq(adminUsers.id, params.userId));

  const jwt = await new SignJWT({
    sid: sessionId,
    jti: rawJti,
    email: params.email,
    role: "owner",
  })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(expiresAt)
    .sign(getSessionSecretBytes());

  return { token: jwt, expiresAt };
}

export interface VerifiedOwnerSession {
  sessionId: string;
  userId: string;
  email: string;
  name: string;
  role: "owner";
}

export async function verifySessionToken(
  token: string | undefined | null
): Promise<VerifiedOwnerSession | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, getSessionSecretBytes());
    const sid = typeof payload.sid === "string" ? payload.sid : null;
    const jti = typeof payload.jti === "string" ? payload.jti : null;
    const email = typeof payload.email === "string" ? payload.email : null;
    if (!sid || !jti || !email || payload.role !== "owner") return null;

    if (!isOwnerEmailAllowed(email)) return null;

    const nowIso = new Date().toISOString();
    const rows = await db
      .select({
        sessionId: adminSessions.id,
        userId: adminUsers.id,
        email: adminUsers.email,
        name: adminUsers.name,
        role: adminUsers.role,
      })
      .from(adminSessions)
      .innerJoin(adminUsers, eq(adminSessions.userId, adminUsers.id))
      .where(
        and(
          eq(adminSessions.id, sid),
          eq(adminSessions.tokenHash, sha256Hex(jti)),
          gt(adminSessions.expiresAt, nowIso)
        )
      )
      .limit(1);

    const row = rows[0];
    if (!row || row.role !== "owner") return null;
    return {
      sessionId: row.sessionId,
      userId: row.userId,
      email: row.email,
      name: row.name,
      role: "owner",
    };
  } catch {
    return null;
  }
}

export async function getOwnerSession(): Promise<VerifiedOwnerSession | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  return verifySessionToken(token);
}

export async function revokeSessionById(sessionId: string): Promise<void> {
  await db.delete(adminSessions).where(eq(adminSessions.id, sessionId));
}

export async function recordAuditLog(entry: {
  actorEmail: string;
  entityType: "product" | "settings" | "category" | "brand" | "import" | "auth";
  entityId: string;
  action: string;
  fieldChanged?: string | null;
  previousValue?: string | null;
  newValue?: string | null;
  note?: string | null;
}): Promise<void> {
  await db.insert(auditLogs).values({
    id: crypto.randomUUID(),
    actorEmail: entry.actorEmail,
    entityType: entry.entityType,
    entityId: entry.entityId,
    action: entry.action,
    fieldChanged: entry.fieldChanged ?? null,
    previousValue: entry.previousValue ?? null,
    newValue: entry.newValue ?? null,
    note: entry.note ?? null,
  });
}

export function isGoogleOAuthConfigured(): boolean {
  return Boolean(
    process.env.GOOGLE_CLIENT_ID?.trim() &&
      process.env.GOOGLE_CLIENT_SECRET?.trim()
  );
}

export function getSiteOrigin(): string {
  return (
    process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/+$/, "") ||
    "http://localhost:3000"
  );
}

export function assertSameOriginRequest(request: Request): boolean {
  const source = request.headers.get("origin") || request.headers.get("referer");
  if (!source) return false;

  try {
    const parsedSource = new URL(source);
    if (parsedSource.protocol !== "http:" && parsedSource.protocol !== "https:") {
      return false;
    }

    const requestUrl = new URL(request.url);
    const requestOrigin = requestUrl.origin;
    const configuredOrigin = new URL(getSiteOrigin()).origin;
    if (parsedSource.origin === requestOrigin || parsedSource.origin === configuredOrigin) {
      return true;
    }

    if (process.env.NODE_ENV !== "production") {
      const loopbackHosts = new Set(["localhost", "127.0.0.1", "[::1]"]);
      if (
        parsedSource.protocol === requestUrl.protocol &&
        parsedSource.port === requestUrl.port &&
        loopbackHosts.has(parsedSource.hostname) &&
        loopbackHosts.has(requestUrl.hostname)
      ) {
        return true;
      }
    }

    return false;
  } catch {
    return false;
  }
}
