import { describe, expect, it } from "vitest";
import {
  clampBasketQuantity,
  sanitizeStoredBasket,
} from "@/components/BasketContext";

describe("Basket quantity and persistence helpers", () => {
  it("clamps basket quantities between 1 and 99", () => {
    expect(clampBasketQuantity(0)).toBe(1);
    expect(clampBasketQuantity(-5)).toBe(1);
    expect(clampBasketQuantity(Number.NaN)).toBe(1);
    expect(clampBasketQuantity(3.6)).toBe(4);
    expect(clampBasketQuantity(99)).toBe(99);
    expect(clampBasketQuantity(250)).toBe(99);
  });

  it("sanitizes persisted basket entries, deduplicates IDs, and strips internal Mr. Cook model codes", () => {
    const entries = sanitizeStoredBasket([
      null,
      { id: "missing-slug" },
      {
        id: "prod-1",
        slug: "hawkins-classic-5-litre-cl50",
        displayName: "Hawkins Classic 5 Litre",
        modelCode: "CL50",
        brand: "Hawkins",
        imageUrl: "/media/products/CL50_1.webp",
        quantity: 2,
        mrpPaise: 227500,
        mrpStatus: "verified",
      },
      {
        id: "prod-1",
        slug: "duplicate-ignored",
        displayName: "Duplicate Entry",
        modelCode: "CL50",
        brand: "Hawkins",
        imageUrl: null,
        quantity: 9,
      },
      {
        id: "mrcook-10651819540783",
        slug: "silky-pressure-cooker",
        displayName: "Mr. Cook Silky Pressure Cooker",
        modelCode: "MC-10651819540783",
        brand: "Mr. Cook",
        imageUrl: "   ",
        quantity: 120,
        mrpPaise: Number.NaN,
        unavailable: true,
      },
    ]);

    expect(entries).toHaveLength(2);
    expect(entries[0]).toEqual({
      id: "prod-1",
      slug: "hawkins-classic-5-litre-cl50",
      displayName: "Hawkins Classic 5 Litre",
      modelCode: "CL50",
      brand: "Hawkins",
      imageUrl: "/media/products/CL50_1.webp",
      quantity: 2,
      mrpPaise: 227500,
      mrpStatus: "verified",
    });
    expect(entries[1]).toEqual({
      id: "mrcook-10651819540783",
      slug: "silky-pressure-cooker",
      displayName: "Mr. Cook Silky Pressure Cooker",
      modelCode: "",
      brand: "Mr. Cook",
      imageUrl: null,
      quantity: 99,
      mrpPaise: null,
      mrpStatus: undefined,
      unavailable: true,
    });
  });

  it("caps stored basket items at 100 unique entries", () => {
    const oversized = Array.from({ length: 120 }, (_, i) => ({
      id: `item-${i}`,
      slug: `item-${i}`,
      displayName: `Item ${i}`,
      modelCode: "",
      brand: "Hawkins",
      imageUrl: null,
      quantity: 1,
    }));

    expect(sanitizeStoredBasket(oversized)).toHaveLength(100);
  });
});
