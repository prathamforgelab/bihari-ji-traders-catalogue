import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { getPublicModelReference } from "@/lib/format";

const manifest = JSON.parse(
  fs.readFileSync(
    path.join(process.cwd(), "data/manifests/mrcook-official-manifest.json"),
    "utf8"
  )
) as {
  products: Array<{
    sourceId: string;
    sourceRecordIds: string[];
    slug: string;
    sourceUrl: string;
    displayName: string;
    verifiedFacts: {
      capacityValue: number | null;
      capacityUnit: string | null;
      material: string | null;
      finish: string | null;
      colour: string | null;
      inductionCompatible: string;
      powerWatts: number | null;
      diameterCm: number | null;
      burnerCount: number | null;
      baseThicknessMm: number | null;
    };
    warranty?: {
      duration: string;
      text: string;
      sourceUrl: string;
    } | null;
    features?: string[];
    includedItems?: string[];
    specs?: Array<{ label: string; value: string }>;
    uncertainties?: string[];
    images: Array<{
      localUrl: string;
      sourceUrl: string;
      exactModelMatch: boolean;
      rightsBasis: string;
      role?: string;
    }>;
  }>;
};

function hasCommerceOrPriceField(value: unknown): boolean {
  if (!value || typeof value !== "object") return false;
  if (Array.isArray(value)) return value.some(hasCommerceOrPriceField);
  return Object.entries(value).some(([key, nested]) =>
    /price|mrp|discount|sale|sku|barcode|inventory|availability|cart|checkout/i.test(key) ||
    hasCommerceOrPriceField(nested)
  );
}

describe("Mr. Cook source manifest", () => {
  it("keeps unique product families and excludes storefront prices and checkout data", () => {
    expect(manifest.products).toHaveLength(91);
    expect(new Set(manifest.products.map((product) => product.sourceId)).size).toBe(91);
    expect(new Set(manifest.products.map((product) => product.slug)).size).toBe(91);
    expect(
      manifest.products.reduce((count, product) => count + product.sourceRecordIds.length, 0)
    ).toBe(95);
    expect(manifest.products.every((product) => !("sourceDescription" in product))).toBe(true);
    expect(manifest.products.every((product) => product.verifiedFacts !== undefined)).toBe(true);
    expect(hasCommerceOrPriceField(manifest)).toBe(false);
    expect(
      manifest.products.every((product) =>
        product.sourceUrl.startsWith("https://www.buyunited.in/products/")
      )
    ).toBe(true);
  });

  it("seeds each product with its canonical official product slug", () => {
    const migration = fs.readFileSync(
      path.join(
        process.cwd(),
        "netlify/database/migrations/20261214020000_mrcook_catalogue/migration.sql"
      ),
      "utf8"
    );
    for (const product of manifest.products) {
      expect(migration).toContain(
        `VALUES ('mrcook-${product.sourceId}', '${product.slug}',`
      );
    }
  });

  it("uses exact, locally stored gallery images and keeps missing-image records in draft status", () => {
    const withImage = manifest.products.filter((product) => product.images.length > 0);
    const withoutImage = manifest.products.filter((product) => product.images.length === 0);
    expect(withImage).toHaveLength(88);
    expect(withoutImage).toHaveLength(3);
    expect(withoutImage.map((p) => p.slug).sort()).toEqual([
      "mr-cook-by-united-metalik-economix-500-watt-mixer-grinder-with-1-jar-stainless-steel-maroon-white",
      "mr-cook-caldo-1000-watt-dry-iron",
      "mr-cook-masterpress-1000-watt-dry-iron",
    ]);

    const totalImages = withImage.reduce((sum, p) => sum + p.images.length, 0);
    expect(totalImages).toBe(541);

    const migration = fs.readFileSync(
      path.join(
        process.cwd(),
        "netlify/database/migrations/20261214020000_mrcook_catalogue/migration.sql"
      ),
      "utf8"
    );

    const seenLocalUrls = new Set<string>();
    for (const product of withImage) {
      expect(product.images[0].role).toBe("primary");
      for (const image of product.images) {
        expect(image.exactModelMatch).toBe(true);
        expect(image.rightsBasis.length).toBeGreaterThan(10);
        expect(seenLocalUrls.has(image.localUrl)).toBe(false);
        seenLocalUrls.add(image.localUrl);
        expect(
          fs.existsSync(path.join(process.cwd(), "public", image.localUrl.slice(1)))
        ).toBe(true);
        expect(image.sourceUrl).toMatch(
          /^https:\/\/(?:cdn\.shopify\.com|www\.buyunited\.in)\//
        );
        expect(migration).toContain(image.localUrl);
      }
    }
  });

  it("never exposes the internal source identifier as a manufacturer model code", () => {
    expect(getPublicModelReference("Mr. Cook", "MC-10651819540783")).toBeNull();
    expect(getPublicModelReference("Hawkins", "CL50")).toBe("CL50");
  });
});
