import crypto from "node:crypto";
import { eq } from "drizzle-orm";
import { db, adminUsers, passwordResetTokens } from "@/db";
import { sha256Hex } from "@/lib/auth";

async function main() {
  const email = process.env.OWNER_EMAIL?.trim().toLowerCase();
  const owners = email
    ? await db.select().from(adminUsers).where(eq(adminUsers.email, email)).limit(1)
    : await db.select().from(adminUsers).limit(1);

  const owner = owners[0];
  if (!owner) {
    throw new Error("No owner user found. Run `npm run owner:bootstrap` first.");
  }

  const rawToken = crypto.randomBytes(32).toString("hex");
  const expiresAt = new Date(Date.now() + 30 * 60 * 1000).toISOString();

  await db.insert(passwordResetTokens).values({
    id: crypto.randomUUID(),
    userId: owner.id,
    tokenHash: sha256Hex(rawToken),
    expiresAt,
  });

  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/+$/, "") ||
    "http://localhost:3000";

  console.log(`One-time password reset token generated for ${owner.email} (valid 30 minutes):`);
  console.log(`${siteUrl}/admin/reset-password?token=${rawToken}`);
  process.exit(0);
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
