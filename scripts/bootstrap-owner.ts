import crypto from "node:crypto";
import readline from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";
import { eq } from "drizzle-orm";
import { db, adminUsers, siteSettings, auditLogs } from "@/db";
import { hashPassword } from "@/lib/auth";
import { DEFAULT_SITE_SETTINGS } from "@/lib/settings";

async function promptIfMissing(label: string, current?: string): Promise<string> {
  if (current && current.trim()) return current.trim();
  const rl = readline.createInterface({ input, output });
  try {
    const answer = await rl.question(`${label}: `);
    return answer.trim();
  } finally {
    rl.close();
  }
}

async function main() {
  const emailRaw = await promptIfMissing(
    "Owner email",
    process.env.OWNER_EMAIL
  );
  const email = emailRaw.toLowerCase();
  if (!email || !email.includes("@")) {
    throw new Error("A valid OWNER_EMAIL is required.");
  }

  const password = await promptIfMissing(
    "Initial owner password (min 10 chars)",
    process.env.OWNER_INITIAL_PASSWORD
  );
  if (!password || password.length < 10) {
    throw new Error("Password must be at least 10 characters long.");
  }

  const name = process.env.OWNER_NAME?.trim() || "Bihari Ji Traders Owner";
  const { hash, salt } = hashPassword(password);

  // Enforce single-owner invariant: check existing rows
  const allOwners = await db.select().from(adminUsers);
  if (allOwners.length > 0) {
    const existing = allOwners.find((u) => u.email.toLowerCase() === email);
    if (!existing) {
      throw new Error(
        `An owner account (${allOwners[0].email}) already exists. Single-owner enforcement blocks creating a second owner account.`
      );
    }
    await db
      .update(adminUsers)
      .set({
        name,
        passwordHash: hash,
        passwordSalt: salt,
        updatedAt: new Date().toISOString(),
      })
      .where(eq(adminUsers.id, existing.id));
    console.log(`Updated credentials for existing owner: ${email}`);
  } else {
    await db.insert(adminUsers).values({
      id: crypto.randomUUID(),
      email,
      name,
      passwordHash: hash,
      passwordSalt: salt,
      role: "owner",
    });
    console.log(`Provisioned single owner account: ${email}`);
  }

  // Ensure default site_settings row exists without fabricating contacts
  const existingSettings = await db
    .select()
    .from(siteSettings)
    .where(eq(siteSettings.id, "default"))
    .limit(1);
  if (existingSettings.length === 0) {
    await db.insert(siteSettings).values({
      ...DEFAULT_SITE_SETTINGS,
    });
  }

  await db.insert(auditLogs).values({
    id: crypto.randomUUID(),
    actorEmail: email,
    entityType: "auth",
    entityId: email,
    action: "owner_bootstrap",
    note: "Owner credentials provisioned via CLI bootstrap script",
  });

  process.exit(0);
}

main().catch((err) => {
  console.error("Owner bootstrap failed:", err.message);
  process.exit(1);
});
