import { afterEach, describe, expect, it, vi } from "vitest";
import { assertSameOriginRequest, isOwnerEmailAllowed } from "@/lib/auth";

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("owner authorization", () => {
  it("fails closed when OWNER_EMAIL is missing", () => {
    vi.stubEnv("OWNER_EMAIL", "");
    expect(isOwnerEmailAllowed("owner@example.com")).toBe(false);
  });

  it("allows only the configured owner email, case-insensitively", () => {
    vi.stubEnv("OWNER_EMAIL", "Owner@Example.com");
    expect(isOwnerEmailAllowed(" owner@example.com ")).toBe(true);
    expect(isOwnerEmailAllowed("other@example.com")).toBe(false);
  });
});

describe("same-origin protection", () => {
  it("accepts an exact same-origin Origin header", () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://catalogue.example");
    const request = new Request("https://catalogue.example/api/admin", {
      method: "POST",
      headers: { origin: "https://catalogue.example" },
    });
    expect(assertSameOriginRequest(request)).toBe(true);
  });

  it("accepts a same-origin Referer when Origin is absent", () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://catalogue.example");
    const request = new Request("https://catalogue.example/api/admin", {
      method: "POST",
      headers: { referer: "https://catalogue.example/admin" },
    });
    expect(assertSameOriginRequest(request)).toBe(true);
  });

  it("rejects cross-origin and missing-origin requests", () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://catalogue.example");
    const crossOrigin = new Request("https://catalogue.example/api/admin", {
      method: "POST",
      headers: { origin: "https://attacker.example" },
    });
    const missingOrigin = new Request("https://catalogue.example/api/admin", {
      method: "POST",
    });
    expect(assertSameOriginRequest(crossOrigin)).toBe(false);
    expect(assertSameOriginRequest(missingOrigin)).toBe(false);
  });
});
