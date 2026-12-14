import { describe, it, expect } from "vitest";
import {
  formatInrFromPaise,
  getDisplayMrp,
  buildWhatsAppProductUrl,
  buildTelUrl,
  normalizeInternationalPhone,
  formatDisplayPhone,
  normalizeModelCode,
  slugify,
} from "@/lib/format";
import { brandToSlug, classifyOfficialProduct, slugToBrand } from "@/db/taxonomy";
import { resolveWarrantyForProduct } from "@/lib/warranty";
import { resolveManualsForProduct } from "@/lib/manuals";

describe("MRP visibility and INR formatting", () => {
  it("formats verified MRP cleanly in INR", () => {
    expect(formatInrFromPaise(227500)).toBe("₹2,275");
    expect(getDisplayMrp(227500, "verified")).toBe("₹2,275");
  });

  it("never displays unverified, pending, or unpublished MRPs", () => {
    expect(getDisplayMrp(227500, "pending")).toBeNull();
    expect(getDisplayMrp(227500, "unpublished")).toBeNull();
    expect(getDisplayMrp(null, "verified")).toBeNull();
    expect(getDisplayMrp(0, "verified")).toBeNull();
  });
});

describe("WhatsApp and call link builders", () => {
  it("returns null when contact numbers are absent or malformed", () => {
    expect(
      buildWhatsAppProductUrl({
        whatsappNumber: null,
        productName: "Hawkins Classic 5 Litre",
        modelCode: "CL50",
        productUrl: "https://biharijitraders.com/product/hawkins-classic-5-litre-cl50",
      })
    ).toBeNull();
    expect(buildTelUrl("")).toBeNull();
    expect(buildTelUrl(null)).toBeNull();
    // Rejects malformed '+ 9129897487' which strips to +9129897487 (only 8 digits after +91)
    expect(normalizeInternationalPhone("+ 9129897487")).toBeNull();
    expect(buildTelUrl("+ 9129897487")).toBeNull();
  });

  it("normalizes valid Indian mobile numbers to E.164 and display format", () => {
    expect(normalizeInternationalPhone("9129897487")).toBe("+919129897487");
    expect(normalizeInternationalPhone("+91 9129897487")).toBe("+919129897487");
    expect(formatDisplayPhone("+919129897487")).toBe("+91 9129897487");
    expect(buildTelUrl("9129897487")).toBe("tel:+919129897487");
    expect(buildTelUrl("+91 9129897487")).toBe("tel:+919129897487");
  });

  it("includes product name, model code, and canonical URL in WhatsApp prefill", () => {
    const url = buildWhatsAppProductUrl({
      whatsappNumber: "+91 9129897487",
      productName: "Hawkins Classic 5 Litre",
      modelCode: "CL50",
      productUrl: "https://biharijitraders.com/product/hawkins-classic-5-litre-cl50",
    });
    expect(url).toContain("https://wa.me/919129897487?text=");
    const decoded = decodeURIComponent(url!.split("?text=")[1]);
    expect(decoded).toContain("Hawkins Classic 5 Litre");
    expect(decoded).toContain("CL50");
    expect(decoded).toContain(
      "https://biharijitraders.com/product/hawkins-classic-5-litre-cl50"
    );
  });
});

describe("Model code & brand classification", () => {
  it("normalizes Mr. Cook route variants", () => {
    expect(brandToSlug("Mr. Cook")).toBe("mr-cook");
    expect(brandToSlug("Mr Cook")).toBe("mr-cook");
    expect(brandToSlug("Mr.Cook")).toBe("mr-cook");
    expect(slugToBrand("mr-cook")).toBe("Mr. Cook");
    expect(brandToSlug("Sumeet Cookware")).toBe("sumeet-cookware");
  });
  it("normalizes model codes across spaces and hyphens", () => {
    expect(normalizeModelCode("CL 50")).toBe("CL50");
    expect(normalizeModelCode("cl-50")).toBe("CL50");
    expect(slugify("Futura Stainless Steel 4 Litre (FSS40)")).toBe(
      "futura-stainless-steel-4-litre-fss40"
    );
  });

  it("assigns official brands and categories accurately including Glassware", () => {
    const cl50 = classifyOfficialProduct({
      sourceName: "Hawkins Classic 5 Litre (CL50)",
      modelCode: "CL50",
      sourceCategoryHints: ["cooker"],
      imageUrl: "https://www.buyhawkins.in/pc_pix/CL50_1.webp",
    });
    expect(cl50.brand).toBe("Hawkins");
    expect(cl50.categoryId).toBe("cat-pressure-cookers");

    const fss40 = classifyOfficialProduct({
      sourceName: "Futura Stainless Steel 4 Litre (FSS40)",
      modelCode: "FSS40",
      sourceCategoryHints: ["cooker", "futura"],
      imageUrl: "https://www.buyhawkins.in/pc_pix/FSS40_1.webp",
    });
    expect(fss40.brand).toBe("Futura");
    expect(fss40.inductionCompatible).toBe("true");

    const mm30 = classifyOfficialProduct({
      sourceName: "Miss Mary 3 Litre (MM30)",
      modelCode: "MM30",
      sourceCategoryHints: ["cooker"],
      imageUrl: "https://www.buyhawkins.in/pc_pix/MM30_1.webp",
    });
    expect(mm30.brand).toBe("Miss Mary");

    const qsp15 = classifyOfficialProduct({
      sourceName: "Quik 1.5 Litre (QSP15)",
      modelCode: "QSP15",
      sourceCategoryHints: ["cooker"],
      imageUrl: "https://www.buyhawkins.in/pc_pix/QSP15_1.webp",
    });
    expect(qsp15.brand).toBe("Quik");

    const qpm15 = classifyOfficialProduct({
      sourceName: "Quik Borosilicate Measuring Pitcher 1.5 Litre (QPM15)",
      modelCode: "QPM15",
      sourceCategoryHints: ["quik", "pitcher"],
      imageUrl: "https://www.buyhawkins.in/pc_pix/QPM15_1.webp",
    });
    expect(qpm15.brand).toBe("Quik");
    expect(qpm15.categoryId).toBe("cat-glassware");

    const sv = classifyOfficialProduct({
      sourceName: "Safety Valve - 1.5L to 14L (SV)",
      modelCode: "SV",
      sourceCategoryHints: ["access"],
      imageUrl: "https://www.buyhawkins.in/parts_pix/SV.webp",
    });
    expect(sv.brand).toBe("Other/Unbranded");
    expect(sv.categoryId).toBe("cat-accessories-parts");
  });
});

describe("Warranty and manual mapping rules", () => {
  it("preserves exact category warranty scope and written-card caveat", () => {
    const pc = resolveWarrantyForProduct({
      categorySlug: "pressure-cookers",
      brand: "Hawkins",
      productName: "Hawkins Classic 5 Litre",
    });
    expect(pc?.duration).toBe("5 years");
    expect(pc?.text).toContain("written guarantee card");

    const ns = resolveWarrantyForProduct({
      categorySlug: "cookware",
      brand: "Futura",
      productName: "Nonstick Frying Pan 24 cm",
    });
    expect(ns?.duration).toBe("2 years");

    const part = resolveWarrantyForProduct({
      categorySlug: "accessories-parts",
      brand: "Other/Unbranded",
      productName: "Safety Valve - 1.5L to 14L",
    });
    expect(part?.duration).not.toContain("5 years");
  });

  it("includes supplementary notes alongside base manuals when Hawkins specifies them", () => {
    const iclManuals = resolveManualsForProduct({
      categorySlug: "pressure-cookers",
      modelCode: "ICL3T",
      sourceName: "Hawkins Classic Induction 3 Litre Tall",
    });
    expect(iclManuals.some((m) => m.url.includes("AllIndianCookbook.pdf"))).toBe(true);
    expect(
      iclManuals.some(
        (m) => m.isSupplementaryNote && m.url.includes("Hawkins%20IC%20Classic.pdf")
      )
    ).toBe(true);
  });
});
