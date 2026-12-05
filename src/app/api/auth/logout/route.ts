import { NextResponse } from "next/server";
import {
  SESSION_COOKIE_NAME,
  assertSameOriginRequest,
  getOwnerSession,
  recordAuditLog,
  revokeSessionById,
} from "@/lib/auth";

export async function POST(request: Request) {
  if (!assertSameOriginRequest(request)) {
    return NextResponse.json({ error: "Invalid request origin" }, { status: 403 });
  }

  const session = await getOwnerSession();
  if (session) {
    await revokeSessionById(session.sessionId);
    await recordAuditLog({
      actorEmail: session.email,
      entityType: "auth",
      entityId: session.userId,
      action: "logout",
      note: "Owner signed out",
    });
  }

  const response = NextResponse.json({ ok: true });
  response.cookies.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
  return response;
}
