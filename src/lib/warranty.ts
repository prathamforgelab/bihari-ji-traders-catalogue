export interface OfficialWarrantyRule {
  duration: string;
  scope: string;
  text: string;
  sourceUrl: string;
}

const REGISTRATION_SOURCE =
  "https://www.hawkinscookers.com/ProductRegistration.aspx";
const CATALOG_2025_SOURCE =
  "https://www.hawkinscookers.com/landing/pdf/2025_PC_Domestic_Catalog.pdf";
const ABOUT_SOURCE = "https://www.hawkinscookers.com/AboutUs.aspx";

/**
 * Derive official warranty/guarantee guidance strictly per product family and verified text.
 * Never generalize a 5-year or 2-year guarantee across unrelated categories (e.g. spares/electricals).
 * Always preserve the official caveat that the written guarantee card supplied with the unit controls.
 */
export function resolveWarrantyForProduct(params: {
  categorySlug: string;
  brand: string;
  productName: string;
  detailGuaranteeText?: string | null;
  detailSourceUrl?: string | null;
}): OfficialWarrantyRule | null {
  const nameLower = params.productName.toLowerCase();
  const detailG = params.detailGuaranteeText?.trim();
  const detailSource = params.detailSourceUrl || REGISTRATION_SOURCE;

  const caveat =
    "The written guarantee card supplied inside the product carton controls exact terms, exclusions, and authorized service procedures.";

  // 1. If the official BuyHawkins product detail page specifies an exact Guarantee string:
  if (detailG && detailG !== "-" && detailG.length >= 3) {
    const normalizedDuration = detailG
      .replace(/^guarantee:\s*/i, "")
      .trim();
    return {
      duration: normalizedDuration,
      scope: `${params.brand} ${params.categorySlug.replace(/-/g, " ")}`,
      text: `Manufacturer guarantee listed as ${normalizedDuration} from the date of first purchase. ${caveat}`,
      sourceUrl: detailSource,
    };
  }

  // 2. Pressure cookers (all Hawkins / Futura / Miss Mary / Quik domestic pressure cookers)
  if (params.categorySlug === "pressure-cookers") {
    return {
      duration: "5 years",
      scope: "Pressure Cookers",
      text: `All Hawkins pressure cookers carry a 5-year manufacturer guarantee from the date of first purchase. ${caveat}`,
      sourceUrl: CATALOG_2025_SOURCE || ABOUT_SOURCE,
    };
  }

  // 3. Cookware families verified by ProductRegistration.aspx
  if (params.categorySlug === "cookware") {
    if (
      nameLower.includes("nonstick") ||
      nameLower.includes("non-stick") ||
      nameLower.includes("ceramic") ||
      nameLower.includes("cerenity") ||
      nameLower.includes("die cast") ||
      nameLower.includes("die-cast")
    ) {
      return {
        duration: "2 years",
        scope: "Nonstick / Ceramic / Die-Cast Cookware",
        text: `Futura nonstick and coated cookware lines carry a 2-year manufacturer guarantee from the date of first purchase (coated surface terms apply). ${caveat}`,
        sourceUrl: REGISTRATION_SOURCE,
      };
    }

    if (
      nameLower.includes("hard anodised") ||
      nameLower.includes("futura") ||
      nameLower.includes("tri-ply") ||
      nameLower.includes("stainless steel") ||
      nameLower.includes("cast iron")
    ) {
      return {
        duration: "5 years",
        scope: "Hard Anodised, Tri-Ply Stainless Steel & Cast Iron Cookware",
        text: `Futura hard anodised cookware (and eligible heavy-gauge metal cookware lines) carry up to a 5-year manufacturer guarantee from the date of first purchase. ${caveat}`,
        sourceUrl: REGISTRATION_SOURCE,
      };
    }
  }

  // 4. Kitchen electricals / gas stoves / replacement parts / gift sets:
  // Do NOT fabricate or generalize a blanket period if not explicitly listed on the product page.
  if (
    params.categorySlug === "accessories-parts" ||
    params.categorySlug === "kitchen-electricals" ||
    params.categorySlug === "gas-stoves" ||
    params.categorySlug === "gift-sets"
  ) {
    return {
      duration: "As per enclosed guarantee card",
      scope:
        params.categorySlug === "accessories-parts"
          ? "Replacement Parts & Accessories"
          : "Appliances / Multi-Item Sets",
      text: `Warranty terms vary by individual appliance or component (consumable gaskets and fusible safety parts are covered for manufacturing defects only). ${caveat}`,
      sourceUrl: REGISTRATION_SOURCE,
    };
  }

  return null;
}
