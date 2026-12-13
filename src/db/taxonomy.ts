import type { BrandName } from "@/lib/format";

export interface SeedCategory {
  id: string;
  slug: string;
  name: string;
  description: string;
  imageUrl: string;
  sortOrder: number;
}

export interface SeedSubcategory {
  id: string;
  categoryId: string;
  slug: string;
  name: string;
  sortOrder: number;
}

export const TAXONOMY_CATEGORIES: SeedCategory[] = [
  {
    id: "cat-pressure-cookers",
    slug: "pressure-cookers",
    name: "Pressure Cookers",
    description:
      "Inside-fitting safety lid pressure cookers across Hawkins Classic, Contura, Instaa, Hevibase, Stainless Steel, Tri-Ply, Futura, Miss Mary, Quik, and Bigboy lines.",
    imageUrl: "/media/categories/pressure-cookers.webp",
    sortOrder: 1,
  },
  {
    id: "cat-cookware",
    slug: "cookware",
    name: "Cookware",
    description:
      "Tavas, frying pans, deep-fry pans, kadhais, handis, saucepans, cook-n-serve bowls, and casseroles in hard anodised, nonstick, ceramic, tri-ply stainless steel, cast iron, and die-cast.",
    imageUrl: "/media/categories/cookware.webp",
    sortOrder: 2,
  },
  {
    id: "cat-kitchen-electricals",
    slug: "kitchen-electricals",
    name: "Kitchen Electricals",
    description:
      "Single and dual hob induction cooktops, infrared cooktops, electric kettles, smartpot electric cookers, and cold press juicers.",
    imageUrl: "/media/categories/kitchen-electricals.webp",
    sortOrder: 3,
  },
  {
    id: "cat-gas-stoves",
    slug: "gas-stoves",
    name: "Gas Stoves",
    description:
      "Fuel-efficient Hawkins domestic gas stoves engineered for reliable daily Indian cooking.",
    imageUrl: "/media/categories/gas-stoves.webp",
    sortOrder: 4,
  },
  {
    id: "cat-accessories-parts",
    slug: "accessories-parts",
    name: "Accessories and Spare Parts",
    description:
      "Genuine Hawkins gaskets, safety valves, vent weights, body handles, lids, idli stands, grids, separators, and kitchen tools.",
    imageUrl: "/media/categories/accessories-parts.webp",
    sortOrder: 5,
  },
  {
    id: "cat-gift-sets",
    slug: "gift-sets",
    name: "Gift Sets and Multi-Packs",
    description:
      "Curated cookware gift sets, multi-pan sets, and combo packs from Hawkins, Futura, and Quik.",
    imageUrl: "/media/categories/gift-sets.webp",
    sortOrder: 6,
  },
  {
    id: "cat-glassware",
    slug: "glassware",
    name: "Glassware",
    description:
      "Borosilicate Potion Master glass kettles and serving jugs listed by Hawkins Cookers Limited.",
    imageUrl: "/media/categories/glassware.webp",
    sortOrder: 7,
  },
];

export const TAXONOMY_SUBCATEGORIES: SeedSubcategory[] = [
  // Pressure Cookers
  { id: "sub-pc-classic", categoryId: "cat-pressure-cookers", slug: "pc-classic", name: "Hawkins Classic", sortOrder: 1 },
  { id: "sub-pc-contura", categoryId: "cat-pressure-cookers", slug: "pc-contura", name: "Hawkins Contura & Ceramic", sortOrder: 2 },
  { id: "sub-pc-instaa-hevibase", categoryId: "cat-pressure-cookers", slug: "pc-instaa-hevibase", name: "Instaa & Hevibase", sortOrder: 3 },
  { id: "sub-pc-stainless-triply", categoryId: "cat-pressure-cookers", slug: "pc-stainless-triply", name: "Stainless Steel & Tri-Ply", sortOrder: 4 },
  { id: "sub-pc-futura", categoryId: "cat-pressure-cookers", slug: "pc-futura", name: "Futura Pressure Cookers", sortOrder: 5 },
  { id: "sub-pc-miss-mary", categoryId: "cat-pressure-cookers", slug: "pc-miss-mary", name: "Miss Mary & Miss Mary Handi", sortOrder: 6 },
  { id: "sub-pc-quik", categoryId: "cat-pressure-cookers", slug: "pc-quik", name: "Quik Pressure Cookers", sortOrder: 7 },
  { id: "sub-pc-bigboy", categoryId: "cat-pressure-cookers", slug: "pc-bigboy", name: "Bigboy Large Capacity", sortOrder: 8 },

  // Cookware
  { id: "sub-cw-tava", categoryId: "cat-cookware", slug: "cw-tava", name: "Tavas & Griddles", sortOrder: 1 },
  { id: "sub-cw-frying-pan", categoryId: "cat-cookware", slug: "cw-frying-pan", name: "Frying Pans", sortOrder: 2 },
  { id: "sub-cw-kadhai-dfp", categoryId: "cat-cookware", slug: "cw-kadhai-dfp", name: "Deep-Fry Pans & Kadhais", sortOrder: 3 },
  { id: "sub-cw-saucepan", categoryId: "cat-cookware", slug: "cw-saucepan", name: "Saucepans & Tadka Pans", sortOrder: 4 },
  { id: "sub-cw-handi-bowl", categoryId: "cat-cookware", slug: "cw-handi-bowl", name: "Handis, Bowls & Stewpots", sortOrder: 5 },
  { id: "sub-cw-casserole-special", categoryId: "cat-cookware", slug: "cw-casserole-special", name: "Casseroles, Dutch Ovens & Speciality", sortOrder: 6 },

  // Kitchen Electricals
  { id: "sub-el-induction", categoryId: "cat-kitchen-electricals", slug: "el-induction", name: "Induction & Infrared Cooktops", sortOrder: 1 },
  { id: "sub-el-kettles", categoryId: "cat-kitchen-electricals", slug: "el-kettles", name: "Electric Kettles & Fettle", sortOrder: 2 },
  { id: "sub-el-appliances", categoryId: "cat-kitchen-electricals", slug: "el-appliances", name: "Smart Cookers & Juicers", sortOrder: 3 },

  // Gas Stoves
  { id: "sub-gs-stoves", categoryId: "cat-gas-stoves", slug: "gs-stoves", name: "Fuel Saver Gas Stoves", sortOrder: 1 },

  // Accessories and Spare Parts
  { id: "sub-acc-gaskets-valves", categoryId: "cat-accessories-parts", slug: "acc-gaskets-valves", name: "Gaskets, Safety Valves & Vent Weights", sortOrder: 1 },
  { id: "sub-acc-handles", categoryId: "cat-accessories-parts", slug: "acc-handles", name: "Body & Lid Handles", sortOrder: 2 },
  { id: "sub-acc-lids", categoryId: "cat-accessories-parts", slug: "acc-lids", name: "Replacement Lids", sortOrder: 3 },
  { id: "sub-acc-cooking-tools", categoryId: "cat-accessories-parts", slug: "acc-cooking-tools", name: "Idli Stands, Separators, Grids & Tools", sortOrder: 4 },

  // Gift Sets
  { id: "sub-set-gift", categoryId: "cat-gift-sets", slug: "set-gift", name: "Kitchen Gift Packs & Multi-Sets", sortOrder: 1 },

  // Glassware
  { id: "sub-glass-carafes", categoryId: "cat-glassware", slug: "glass-carafes", name: "Glass Kettles & Serving Jugs", sortOrder: 1 },
];

export interface BrandOption {
  id?: string;
  slug: string;
  name: string;
  summary: string;
  sortOrder?: number;
  isVisible?: boolean;
}

export const BRAND_OPTIONS: Array<{ slug: string; name: BrandName; summary: string }> = [
  {
    slug: "hawkins",
    name: "Hawkins",
    summary:
      "Flagship inside-fitting pressure cookers (Classic, Contura, Instaa, Hevibase, Stainless Steel, Tri-Ply, Bigboy), Tri-Ply, Ceramic, Cast Iron, Die-Cast cookware, glassware, appliances, and genuine spares.",
  },
  {
    slug: "futura",
    name: "Futura",
    summary:
      "Futura hard anodised and stainless steel pressure cookers, hard anodised and nonstick cookware, Ironman cast iron, induction cooktops, smart kettles, and cold press juicer.",
  },
  {
    slug: "miss-mary",
    name: "Miss Mary",
    summary:
      "BIS/ISI-certified aluminium domestic pressure cookers and handi cookers engineered for dependable everyday gas and induction cooking.",
  },
  {
    slug: "quik",
    name: "Quik",
    summary:
      "Quik stainless steel pressure cookers and induction-compatible cookware gift packs.",
  },
  {
    slug: "mr-cook",
    name: "Mr. Cook",
    summary:
      "Brand catalogue maintained by Bihari Ji Traders. Product listings appear after model details and image permissions are verified.",
  },
  {
    slug: "other-unbranded",
    name: "Other/Unbranded",
    summary:
      "Universal replacement parts, lids, gaskets, and kitchen tools listed without a specific sub-brand assignment.",
  },
];

export function brandToSlug(brand: string): string {
  const normalized = brand.trim().toLowerCase().replace(/[^a-z0-9]/g, "");
  const found = BRAND_OPTIONS.find(
    (option) => option.name.trim().toLowerCase().replace(/[^a-z0-9]/g, "") === normalized
  );
  if (found) return found.slug;
  return brand.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
}

export function slugToBrand(slug: string): BrandName | null {
  const found = BRAND_OPTIONS.find((b) => b.slug === slug);
  return found ? found.name : null;
}

export function classifyOfficialProduct(input: {
  sourceName: string;
  modelCode: string;
  sourceCategoryHints: string[];
  imageUrl: string;
}): {
  brand: BrandName;
  categoryId: string;
  subcategoryId: string;
  productType: string;
  material: string | null;
  finish: string | null;
  colour: string | null;
  capacityValue: number | null;
  capacityUnit: string | null;
  diameterCm: number | null;
  baseThicknessMm: number | null;
  powerWatts: number | null;
  burnerCount: number | null;
  inductionCompatible: "true" | "false" | "unknown";
  tags: string[];
} {
  const name = input.sourceName;
  const lower = name.toLowerCase();
  const code = input.modelCode.toUpperCase();
  const hints = new Set(input.sourceCategoryHints.map((h) => h.toLowerCase()));

  let brand: BrandName = "Hawkins";
  const isPart = input.imageUrl.includes("/parts_pix/");
  const isGenericSpare =
    isPart &&
    !lower.includes("hawkins") &&
    !lower.includes("futura") &&
    !lower.includes("miss mary") &&
    !lower.includes("quik");

  if (code.startsWith("MM") || code.startsWith("IMM") || code === "BHMM" || lower.includes("miss mary")) {
    brand = "Miss Mary";
  } else if (code.startsWith("QSP") || code.startsWith("IQ") || lower.includes("quik")) {
    brand = "Quik";
  } else if (isGenericSpare || code === "BSPTL3N") {
    brand = "Other/Unbranded";
  } else if (
    lower.includes("futura") ||
    code.startsWith("FP") ||
    code.startsWith("IFP") ||
    code.startsWith("FSS") ||
    code.startsWith("BGF") ||
    code.startsWith("BHF") ||
    code === "IGF" ||
    code === "SVF" ||
    code === "VWF" ||
    code === "BRUSH" ||
    code === "CWMIN" ||
    code === "CPJ1" ||
    code === "FET15" ||
    code === "FIC1A1" ||
    code === "FIC2A1" ||
    code === "FKTA1" ||
    code === "FKTB1" ||
    code === "FSP1W" ||
    code === "HAGP1" ||
    code === "ASET4" ||
    code === "NSET4" ||
    code === "24HAGP" ||
    code === "24NSGP" ||
    code.startsWith("IACB") ||
    code.startsWith("INCB") ||
    (!lower.includes("hawkins") &&
      (hints.has("cookware") || hints.has("futura") || input.imageUrl.includes("/cw_pix/")) &&
      (lower.includes("hard anodised") ||
        lower.includes("nonstick") ||
        lower.includes("ironman") ||
        code.startsWith("NCI") ||
        code.startsWith("CI")) &&
      !lower.includes("ceramic") &&
      !lower.includes("cerenity") &&
      !lower.includes("shielded") &&
      !lower.includes("die cast") &&
      !lower.includes("aqua") &&
      !lower.includes("tri-ply") &&
      !lower.includes("triply"))
  ) {
    brand = "Futura";
  } else if (lower.includes("hawkins") || !isGenericSpare) {
    brand = "Hawkins";
  }

  let categoryId = "cat-cookware";
  let subcategoryId = "sub-cw-frying-pan";
  let productType = "Cookware";

  const isGlassware = code === "QPM15" || code === "QPP15" || lower.includes("glass carafe");
  const isGasStove = hints.has("gasstove") || code.startsWith("GSFS") || lower.includes("gas stove");
  const isElectrical =
    hints.has("electrical") ||
    ["CPJ1", "FET15", "FIC1A1", "FIC2A1", "FKTA1", "FKTB1", "FSP1W", "HIC1", "HIR1", "HKT1R", "HKTS18"].includes(code);
  const isGiftSet =
    hints.has("sets") ||
    code === "24NSGP" ||
    code === "IQFS" ||
    code === "IQGP1" ||
    code === "IQGP2" ||
    ((lower.includes("gift set") || lower.includes("gift pack") || lower.includes("cookware set") || lower.includes("multi-pan")) &&
      !code.startsWith("CWMIN"));
  const isAccessoryOrPart =
    isPart ||
    hints.has("access") ||
    code.startsWith("ADS") ||
    code.startsWith("SDS") ||
    code.startsWith("ID") ||
    code.startsWith("SSID") ||
    code.startsWith("UID") ||
    code.startsWith("GRID") ||
    code.startsWith("KIT") ||
    code.startsWith("PSPT") ||
    code.startsWith("RSPT") ||
    code.startsWith("SSPT") ||
    code.startsWith("BSPT") ||
    code.startsWith("LID") ||
    code.startsWith("BG") ||
    code.startsWith("IG") ||
    code === "LG" ||
    code === "WG" ||
    code.startsWith("BH") ||
    code.startsWith("SBH") ||
    code.startsWith("SV") ||
    code.startsWith("VW") ||
    code === "BRUSH" ||
    code === "MIN" ||
    code === "CWMIN" ||
    code.startsWith("SCRB");
  const isPressureCooker =
    !isAccessoryOrPart &&
    !isGlassware &&
    (hints.has("cooker") ||
      input.imageUrl.includes("/pc_pix/") ||
      /^(CL|ICL|HC|IHC|CB|CXT|CAG|CMY|CTR|ICC|ICR|ICY|ICG|ICU|IIH|IH|HSI|HSS|SSC|HSST|SSTCL|SSTCO|SSTPP|FP|IFP|FSS|BB|MM|IMM|QSP)/.test(
        code
      ));

  if (isGlassware) {
    categoryId = "cat-glassware";
    subcategoryId = "sub-glass-carafes";
    productType = lower.includes("kettle") ? "Glass Kettle Carafe" : "Glass Serving Jug";
  } else if (isGasStove) {
    categoryId = "cat-gas-stoves";
    subcategoryId = "sub-gs-stoves";
    productType = "Gas Stove";
  } else if (isElectrical) {
    categoryId = "cat-kitchen-electricals";
    if (lower.includes("kettle") || lower.includes("fettle")) {
      subcategoryId = "sub-el-kettles";
      productType = lower.includes("fettle") ? "Electric Kettle & Flask" : "Electric Kettle";
    } else if (lower.includes("induction") || lower.includes("infrared")) {
      subcategoryId = "sub-el-induction";
      productType = lower.includes("infrared") ? "Infrared Cooktop" : "Induction Cooktop";
    } else {
      subcategoryId = "sub-el-appliances";
      productType = lower.includes("juicer") ? "Cold Press Juicer" : "Smart Electric Cooker";
    }
  } else if (isGiftSet) {
    categoryId = "cat-gift-sets";
    subcategoryId = "sub-set-gift";
    productType = "Gift Set / Multi-Pack";
  } else if (isAccessoryOrPart) {
    categoryId = "cat-accessories-parts";
    if (lower.includes("gasket") || lower.includes("safety valve") || lower.includes("vent weight") || lower.includes("regulator")) {
      subcategoryId = "sub-acc-gaskets-valves";
      if (lower.includes("gasket")) productType = "Gasket";
      else if (lower.includes("safety valve")) productType = "Safety Valve";
      else productType = "Vent Weight / Regulator";
    } else if (lower.includes("handle")) {
      subcategoryId = "sub-acc-handles";
      productType = "Body Handle";
    } else if (lower.includes("lid")) {
      subcategoryId = "sub-acc-lids";
      productType = "Replacement Lid";
    } else {
      subcategoryId = "sub-acc-cooking-tools";
      if (lower.includes("idli")) productType = "Idli Stand";
      else if (lower.includes("dish set") || lower.includes("separator")) productType = "Separator Dish Set";
      else if (lower.includes("grid")) productType = "Pressure Cooker Grid";
      else if (lower.includes("spatula") || lower.includes("skimmer") || lower.includes("turner") || lower.includes("ladle")) productType = "Cooking Tool";
      else if (lower.includes("repair")) productType = "Repair Kit";
      else if (lower.includes("miniature") || lower.includes("toy")) productType = "Collectible / Toy Set";
      else productType = "Cleaning & Care";
    }
  } else if (isPressureCooker) {
    categoryId = "cat-pressure-cookers";
    productType = "Pressure Cooker";
    if (/^(CL|ICL)/.test(code)) subcategoryId = "sub-pc-classic";
    else if (/^(HC|IHC|CB|CXT|CAG|CMY|CTR|ICC|ICR|ICY|ICG|ICU)/.test(code)) subcategoryId = "sub-pc-contura";
    else if (/^(IIH|IH)/.test(code) && !/^HSI/.test(code)) subcategoryId = "sub-pc-instaa-hevibase";
    else if (/^(HSS|SSC|HSST|SSTCL|SSTCO|SSTPP|HSI)/.test(code)) subcategoryId = "sub-pc-stainless-triply";
    else if (/^(FP|IFP|FSS)/.test(code)) subcategoryId = "sub-pc-futura";
    else if (/^(MM|IMM)/.test(code)) subcategoryId = "sub-pc-miss-mary";
    else if (/^QSP/.test(code)) subcategoryId = "sub-pc-quik";
    else if (/^BB/.test(code)) subcategoryId = "sub-pc-bigboy";
    else subcategoryId = "sub-pc-classic";
  } else {
    categoryId = "cat-cookware";
    if (lower.includes("tava")) {
      subcategoryId = "sub-cw-tava";
      productType = "Tava";
    } else if (lower.includes("frying pan") || (lower.includes("fry pan") && !lower.includes("deep-fry") && !lower.includes("stir-fry"))) {
      subcategoryId = "sub-cw-frying-pan";
      productType = "Frying Pan";
    } else if (lower.includes("deep-fry") || lower.includes("deep fry") || lower.includes("kadhai") || lower.includes("stir-fry") || lower.includes("wok") || lower.includes("curry pan") || lower.includes("all-purpose") || lower.includes("all purpose") || lower.includes("sauté") || lower.includes("tasla")) {
      subcategoryId = "sub-cw-kadhai-dfp";
      productType = lower.includes("kadhai") ? "Kadhai" : "Deep-Fry Pan / Wok";
    } else if (lower.includes("tadka") || lower.includes("saucepan") || lower.includes("tpan") || lower.includes("t-pan") || lower.includes("butter warmer")) {
      subcategoryId = "sub-cw-saucepan";
      productType = lower.includes("tadka") ? "Tadka Pan" : "Saucepan";
    } else if (lower.includes("handi") || lower.includes("bowl") || lower.includes("stewpot") || lower.includes("patila") || lower.includes("pasta")) {
      subcategoryId = "sub-cw-handi-bowl";
      productType = lower.includes("handi") ? "Handi" : "Cook-n-Serve Bowl / Stewpot";
    } else {
      subcategoryId = "sub-cw-casserole-special";
      if (lower.includes("casserole")) productType = "Casserole";
      else if (lower.includes("dutch oven")) productType = "Dutch Oven";
      else if (lower.includes("grill")) productType = "Grill Pan";
      else if (lower.includes("appe") || lower.includes("paniyarakkal") || lower.includes("appam") || lower.includes("appachatty") || lower.includes("breakfast pan") || lower.includes("uttapam") || lower.includes("snack")) productType = "Appe / Snack Pan";
      else if (lower.includes("pizza") || lower.includes("cake")) productType = "Pizza Maker / Cake Baker";
      else productType = "Speciality Cookware";
    }
  }

  let material: string | null = null;
  if (lower.includes("tri-ply") || lower.includes("triply")) material = "Tri-Ply Stainless Steel";
  else if (lower.includes("stainless steel") || code.startsWith("HSS") || code.startsWith("SSC") || code.startsWith("FSS") || code.startsWith("QSP")) material = "Stainless Steel";
  else if (lower.includes("hard anodised") || code.startsWith("FP") || code.startsWith("IFP") || code.startsWith("IIH") || code.startsWith("CB") || code.startsWith("CXT")) material = "Hard Anodised Aluminium";
  else if (lower.includes("cast iron")) material = "Cast Iron";
  else if (lower.includes("die cast") || lower.includes("die-cast")) material = "Pressure Die-Cast Aluminium";
  else if (lower.includes("glass")) material = "Borosilicate / Toughened Glass";
  else if (isPressureCooker && /^(CL|ICL|HC|IHC|IH|BB|MM|IMM)/.test(code)) material = "Virgin Aluminium";

  let finish: string | null = null;
  if (lower.includes("shielded nonstick")) finish = "Shielded Nonstick";
  else if (lower.includes("ceramic nonstick") || lower.includes("cerenity") || lower.includes("ceramic coated") || lower.includes("ceramic-coated") || lower.includes("aqua")) finish = "Ceramic Nonstick";
  else if (lower.includes("nonstick")) finish = "Nonstick";
  else if (lower.includes("hard anodised")) finish = "Hard Anodised";
  else if (lower.includes("enamel")) finish = "Enamel Coated";
  else if (lower.includes("stainless steel") || lower.includes("tri-ply")) finish = "Stainless Steel";

  let colour: string | null = null;
  for (const c of ["Tomato Red", "Apple Green", "Mustard Yellow", "Olive Green", "Sea Salt Aqua", "Sea-salt Aqua", "Aqua", "Black", "Red", "Grey", "Silver"]) {
    if (lower.includes(c.toLowerCase())) {
      colour = c === "Sea-salt Aqua" ? "Sea Salt Aqua" : c;
      break;
    }
  }

  let capacityValue: number | null = null;
  let capacityUnit: string | null = null;
  const litMatch = name.match(/(\d+(?:\.\d+)?)\s*(?:Litre|Litres|L)\b/i);
  const cupMatch = name.match(/(\d+(?:\.\d+)?)\s*Cup\b/i);
  const mlMatch = name.match(/(\d+(?:\.\d+)?)\s*ml\b/i);
  if (litMatch) {
    capacityValue = parseFloat(litMatch[1]);
    capacityUnit = "Litre";
  } else if (cupMatch) {
    capacityValue = parseFloat(cupMatch[1]);
    capacityUnit = "Cup";
  } else if (mlMatch) {
    capacityValue = parseFloat(mlMatch[1]);
    capacityUnit = "ml";
  }

  let diameterCm: number | null = null;
  const diaMatch = name.match(/(\d+(?:\.\d+)?)\s*cm\b/i);
  if (diaMatch) diameterCm = parseFloat(diaMatch[1]);

  let baseThicknessMm: number | null = null;
  const thickMatch = name.match(/(\d+(?:\.\d+)?)\s*mm\b/i);
  if (thickMatch) baseThicknessMm = parseFloat(thickMatch[1]);

  let powerWatts: number | null = null;
  const wattMatch = name.match(/(\d+)\s*W\b/i);
  if (wattMatch) powerWatts = parseInt(wattMatch[1], 10);

  let burnerCount: number | null = null;
  const burnerMatch = name.match(/(\d+)\s*Burner\b/i);
  if (burnerMatch) burnerCount = parseInt(burnerMatch[1], 10);

  let inductionCompatible: "true" | "false" | "unknown" = "unknown";
  if (
    lower.includes("induction compatible") ||
    (lower.includes("induction") && !lower.includes("cooktop") && !lower.includes("hob")) ||
    /^(ICL|IHC|ICC|ICR|ICY|ICG|ICU|IIH|IH|HSI|HSS|SSC|HSST|SSTCL|SSTCO|SSTPP|FSS|IFP|IMM|QSP|CI|HCI|NCI|NSF|NSD|NSP|SS|PS|STP)/.test(
      code
    )
  ) {
    inductionCompatible = "true";
  }

  const tags: string[] = [];
  if (inductionCompatible === "true") tags.push("Induction Compatible");
  if (material) tags.push(material);
  if (finish && finish !== material) tags.push(finish);
  if (lower.includes("glass lid")) tags.push("With Glass Lid");
  else if (lower.includes("stainless steel lid")) tags.push("With Stainless Steel Lid");
  else if (lower.includes("hard anodised lid")) tags.push("With Hard Anodised Lid");
  if (hints.has("pro") || lower.includes("pro ")) tags.push("Pro Series");
  if (hints.has("aqua")) tags.push("Aqua Series");

  return {
    brand,
    categoryId,
    subcategoryId,
    productType,
    material,
    finish,
    colour,
    capacityValue,
    capacityUnit,
    diameterCm,
    baseThicknessMm,
    powerWatts,
    burnerCount,
    inductionCompatible,
    tags: Array.from(new Set(tags)),
  };
}
