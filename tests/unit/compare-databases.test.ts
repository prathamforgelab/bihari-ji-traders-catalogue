import { describe, expect, it } from "vitest";
import {
  REQUIRED_APP_TABLES,
  redactDatabaseSecrets,
} from "../../scripts/compare-databases";

describe("Database parity verification utilities", () => {
  it("requires all 13 application tables including brands", () => {
    expect(REQUIRED_APP_TABLES).toHaveLength(13);
    expect(REQUIRED_APP_TABLES).toContain("brands");
    expect(REQUIRED_APP_TABLES).toContain("products");
    expect(REQUIRED_APP_TABLES).toContain("product_images");
    expect(REQUIRED_APP_TABLES).toContain("site_settings");
  });

  it("redacts PostgreSQL connection strings from error messages", () => {
    const raw =
      "Connection failed for postgres://user:secret@host.example.com:5432/db and postgresql://other:pw@neon.tech/app";
    const redacted = redactDatabaseSecrets(raw);
    expect(redacted).not.toContain("secret");
    expect(redacted).not.toContain("pw@");
    expect(redacted).toContain("postgresql://[REDACTED]");
  });
});
