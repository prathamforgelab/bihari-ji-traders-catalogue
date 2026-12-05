import crypto from "node:crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db, adminUsers } from "@/db";
import {
  SESSION_COOKIE_NAME,
  createOwnerSession,
  getAllowedOwnerEmail,
  getSiteOrigin,
  isGoogleOAuthConfigured,
  isOwnerEmailAllowed,
  recordAuditLog,
} from "@/lib/auth";

export async function GET(request: Request) {
  const origin = getSiteOrigin();
  if (!isGoogleOAuthConfigured()) {
    return NextResponse.redirect(
      new URL("/admin/login?error=google_not_configured", origin)
    );
  }

  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  const oauthError = url.searchParams.get("error");

  if (oauthError || !code || !state) {
    return NextResponse.redirect(
      new URL("/admin/login?error=google_denied", origin)
    );
  }

  const cookieStore = await cookies();
  const savedState = cookieStore.get("bjt_oauth_state")?.value;
  const codeVerifier = cookieStore.get("bjt_oauth_verifier")?.value;

  if (!savedState || !codeVerifier || savedState !== state) {
    return NextResponse.redirect(
      new URL("/admin/login?error=invalid_oauth_state", origin)
    );
  }

  try {
    const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: process.env.GOOGLE_CLIENT_ID!.trim(),
        client_secret: process.env.GOOGLE_CLIENT_SECRET!.trim(),
        redirect_uri: `${origin}/api/auth/google/callback`,
        grant_type: "authorization_code",
        code_verifier: codeVerifier,
      }),
    });

    if (!tokenRes.ok) {
      return NextResponse.redirect(
        new URL("/admin/login?error=google_token_error", origin)
      );
    }

    const tokens = (await tokenRes.json()) as { access_token?: string };
    if (!tokens.access_token) {
      return NextResponse.redirect(
        new URL("/admin/login?error=google_token_error", origin)
      );
    }

    const userInfoRes = await fetch(
      "https://openidconnect.googleapis.com/v1/userinfo",
      {
        headers: { Authorization: `Bearer ${tokens.access_token}` },
      }
    );
    if (!userInfoRes.ok) {
      return NextResponse.redirect(
        new URL("/admin/login?error=google_userinfo_error", origin)
      );
    }

    const userInfo = (await userInfoRes.json()) as {
      sub?: string;
      email?: string;
      email_verified?: boolean;
      name?: string;
    };

    const email = userInfo.email?.trim().toLowerCase();
    if (!email || !userInfo.email_verified || !isOwnerEmailAllowed(email)) {
      await recordAuditLog({
        actorEmail: email || "unknown",
        entityType: "auth",
        entityId: "google_oauth",
        action: "google_login_rejected",
        note: "Google account does not match authorized single owner",
      });
      return NextResponse.redirect(
        new URL("/admin/login?error=unauthorized_owner", origin)
      );
    }

    // Strict single-owner check: user MUST already exist as owner OR be the sole configured OWNER_EMAIL on empty admin_users
    const rows = await db
      .select()
      .from(adminUsers)
      .where(eq(adminUsers.email, email))
      .limit(1);

    let owner = rows[0];
    if (!owner) {
      const allowedEmail = getAllowedOwnerEmail();
      if (allowedEmail && allowedEmail === email) {
        const existingAny = await db
          .select({ id: adminUsers.id })
          .from(adminUsers)
          .limit(1);
        if (existingAny.length === 0) {
          const ownerId = crypto.randomUUID();
          await db.insert(adminUsers).values({
            id: ownerId,
            email,
            name: userInfo.name?.trim() || "Bihari Ji Traders Owner",
            googleSub: userInfo.sub ?? null,
            role: "owner",
          });
          const created = await db
            .select()
            .from(adminUsers)
            .where(eq(adminUsers.id, ownerId))
            .limit(1);
          owner = created[0];
        }
      }
    }

    if (!owner || owner.role !== "owner") {
      return NextResponse.redirect(
        new URL("/admin/login?error=unauthorized_owner", origin)
      );
    }

    if (userInfo.sub && owner.googleSub !== userInfo.sub) {
      await db
        .update(adminUsers)
        .set({
          googleSub: userInfo.sub,
          updatedAt: new Date().toISOString(),
        })
        .where(eq(adminUsers.id, owner.id));
    }

    const { token, expiresAt } = await createOwnerSession({
      userId: owner.id,
      email: owner.email,
      userAgent: request.headers.get("user-agent"),
      ipAddress:
        request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || null,
    });

    await recordAuditLog({
      actorEmail: owner.email,
      entityType: "auth",
      entityId: owner.id,
      action: "login_google",
      note: "Owner signed in via Google OAuth",
    });

    const response = NextResponse.redirect(new URL("/admin", origin));
    response.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      expires: expiresAt,
    });
    response.cookies.delete("bjt_oauth_state");
    response.cookies.delete("bjt_oauth_verifier");
    return response;
  } catch {
    return NextResponse.redirect(
      new URL("/admin/login?error=google_callback_failed", origin)
    );
  }
}
