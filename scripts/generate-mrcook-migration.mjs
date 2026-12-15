import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const manifestPath = path.join(root, "data/manifests/mrcook-official-manifest.json");
const outputPath = path.join(
  root,
  "netlify/database/migrations/20261214020000_mrcook_catalogue/migration.sql"
);
const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));

if (!Array.isArray(manifest.products) || manifest.products.length === 0) {
  throw new Error("The Mr. Cook manifest must contain at least one product family.");
}
const sourceIds = new Set();
for (const product of manifest.products) {
  if (!product.sourceId || sourceIds.has(product.sourceId)) {
    throw new Error(`Missing or duplicate internal source ID: ${product.sourceId}`);
  }
  sourceIds.add(product.sourceId);
  if (
    !product.displayName ||
    !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(product.slug || "") ||
    !product.sourceUrl?.startsWith("https://www.buyunited.in/products/")
  ) {
    throw new Error(`Missing product name, valid official slug, or source URL for source ID ${product.sourceId}`);
  }
}

const esc = (value) => `'${String(value).replaceAll("'", "''")}'`;
const sql = (value) => (value === null || value === undefined ? "NULL" : esc(value));
const json = (value) => esc(JSON.stringify(value));
function categoryFor(product) {
  const text = `${product.productType || ""} ${product.displayName} ${product.sourceTags.join(" ")}`.toLowerCase();
  if (/pressure cooker|ezy\s*lock/.test(text)) return "cat-pressure-cookers";
  if (/gas stove|l\.p\.? gas|burner/.test(text)) return "cat-gas-stoves";
  if (/gift|combo|kitchen set|cookware set|travel pack/.test(text)) return "cat-gift-sets";
  if (/mixer grinder|induction cooktop|infrared cooktop|cook-top|electric kettle|iron\b|hand blender|sandwich maker|otg\b|air fryer|rice cooker|tandoor|appliance/.test(text)) return "cat-kitchen-electricals";
  return "cat-cookware";
}

function productTypeFor(product) {
  if (product.productType) return product.productType;
  const title = product.displayName;
  if (/pressure cooker/i.test(title)) return "Pressure Cooker";
  if (/gas stove/i.test(title)) return "Gas Stove";
  if (/induction cooktop|infrared cooktop|cook-top/i.test(title)) return "Cooktop";
  if (/electric kettle/i.test(title)) return "Electric Kettle";
  if (/rice cooker/i.test(title)) return "Rice Cooker";
  if (/tiffin box/i.test(title)) return "Tiffin Box";
  if (/water bottle/i.test(title)) return "Water Bottle";
  if (/cookware set|kitchen set/i.test(title)) return "Cookware Set";
  if (/mixer grinder/i.test(title)) return "Mixer Grinder";
  if (/iron/i.test(title)) return "Iron";
  if (/tawa/i.test(title)) return "Tawa";
  if (/kadai|kadhai/i.test(title)) return "Kadhai";
  if (/sauce ?pan/i.test(title)) return "Saucepan";
  if (/frying pan|frypan/i.test(title)) return "Frying Pan";
  return null;
}

function facts(product) {
  const sourceFacts = product.verifiedFacts;
  if (!sourceFacts || typeof sourceFacts !== "object") {
    throw new Error(`Missing structured source facts for ${product.displayName}`);
  }
  return {
    capacityValue: sourceFacts.capacityValue ?? null,
    capacityUnit: sourceFacts.capacityUnit ?? null,
    material: sourceFacts.material ?? null,
    finish: sourceFacts.finish ?? null,
    colour: sourceFacts.colour ?? null,
    induction: sourceFacts.inductionCompatible ?? "unknown",
    powerWatts: sourceFacts.powerWatts ?? null,
    diameterCm: sourceFacts.diameterCm ?? null,
    burnerCount: sourceFacts.burnerCount ?? null,
    baseThicknessMm: sourceFacts.baseThicknessMm ?? null,
  };
}

const statements = [
  `-- Generated from data/manifests/mrcook-official-manifest.json. Do not add storefront selling prices or infer MRPs.`,
  `-- Product details checked ${manifest.sourceCheckedAt}; all rows are additive and safe to reapply.`,
  `BEGIN;`,
  `UPDATE categories SET description = ${esc("Pressure cookers across Hawkins, Futura, Miss Mary, Quik, and Mr. Cook ranges, with manufacturer-listed capacities, materials, and compatibility where available.")}, updated_at = CURRENT_TIMESTAMP::text WHERE id = 'cat-pressure-cookers';`,
  `UPDATE categories SET description = ${esc("Tavas, frying pans, kadhais, handis, saucepans, lunchware, bottles, cookware sets, and serving pieces from the listed brands.")}, updated_at = CURRENT_TIMESTAMP::text WHERE id = 'cat-cookware';`,
  `UPDATE categories SET description = ${esc("Induction cooktops, mixer grinders, irons, kettles, and other kitchen appliances from the listed brands.")}, updated_at = CURRENT_TIMESTAMP::text WHERE id = 'cat-kitchen-electricals';`,
  `UPDATE categories SET description = ${esc("Domestic gas stoves from the listed brands, with burner and construction details shown when verified.")}, updated_at = CURRENT_TIMESTAMP::text WHERE id = 'cat-gas-stoves';`,
  `UPDATE categories SET description = ${esc("Replacement parts and kitchen tools. Brand and compatibility details are shown only when verified.")}, updated_at = CURRENT_TIMESTAMP::text WHERE id = 'cat-accessories-parts';`,
  `UPDATE categories SET description = ${esc("Cookware sets and multi-piece kitchen collections from the listed brands.")}, updated_at = CURRENT_TIMESTAMP::text WHERE id = 'cat-gift-sets';`,
  `UPDATE categories SET description = ${esc("Glassware and serving pieces from the listed brands.")}, updated_at = CURRENT_TIMESTAMP::text WHERE id = 'cat-glassware';`,
  `UPDATE brands SET summary = ${esc("Pressure cookers, cookware, and kitchen appliances from Mr. Cook, with source-linked details and images where available.")}, updated_at = CURRENT_TIMESTAMP::text WHERE slug = 'mr-cook';`,
  `UPDATE site_settings SET`,
  `  announcement_text = CASE WHEN announcement_text = ${esc("Bihari Ji Traders — Official Hawkins, Futura, Miss Mary & Quik Product Catalogue • Kanpur Nagar")} THEN ${esc("Bihari Ji Traders — Hawkins, Futura, Miss Mary, Quik & Mr. Cook Product Catalogue • Kanpur Nagar")} ELSE announcement_text END,`,
  `  hero_title = CASE WHEN hero_title = ${esc("Explore the Complete Hawkins Kitchen Range")} THEN ${esc("Thoughtful essentials for every kitchen.")} ELSE hero_title END,`,
  `  hero_subtitle = CASE WHEN hero_subtitle = ${esc("Browse pressure cookers, cookware, kitchen electricals, gas stoves, glassware, and genuine spare parts with verified specifications, official MRP, and product manuals.")} THEN ${esc("Explore pressure cookers, cookware, appliances, and everyday kitchen tools. Product details are linked to their source and shown when verified.")} ELSE hero_subtitle END,`,
  `  about_summary = CASE WHEN about_summary = ${esc("Bihari Ji Traders (69/228, Danakhori, Bhusatoli, Kanpur Nagar, Uttar Pradesh) serves household cooks and trade dealers with the complete product catalogue from Hawkins Cookers Limited.")} THEN ${esc("Bihari Ji Traders in Danakhori, Kanpur Nagar, presents product information from Hawkins, Futura, Miss Mary, Quik, and Mr. Cook.")} ELSE about_summary END,`,
  `  updated_at = CURRENT_TIMESTAMP::text WHERE id = 'default';`,
];

const usedSlugs = new Set();
for (const product of manifest.products) {
  const productId = `mrcook-${product.sourceId}`;
  const modelCode = `MC-${product.sourceId}`;
  const baseSlug = product.slug;
  let slug = baseSlug;
  let suffix = 2;
  while (usedSlugs.has(slug)) slug = `${baseSlug}-${suffix++}`;
  usedSlugs.add(slug);
  const extracted = facts(product);
  const visible = product.images.length > 0;
  const raw = {
    sourceId: product.sourceId,
    sourceRecordIds: product.sourceRecordIds,
    sourceUrl: product.sourceUrl,
    sourceUrls: product.sourceUrls,
    sourceCheckedAt: product.sourceCheckedAt,
    sourceName: product.sourceName,
    variantOptions: product.variantOptions,
    sourceTags: product.sourceTags,
    verifiedFacts: product.verifiedFacts,
    includedItems: product.includedItems ?? [],
    warranty: product.warranty ?? null,
    uncertainties: product.uncertainties ?? [],
    imageSources: product.images.map((image) => image.sourceUrl),
  };
  const features = Array.isArray(product.features) ? product.features : [];
  const includedItems = Array.isArray(product.includedItems) ? product.includedItems : [];
  const warranty = product.warranty ?? null;
  const reviewReason = visible
    ? null
    : (product.uncertainties?.[0] ||
        `No exact-model image was present in the official source checked on ${manifest.sourceCheckedAt.slice(0, 10)}; kept as a draft.`);
  const productValues = [
    sql(productId), sql(slug), sql(product.sourceName), sql(product.displayName),
    sql("Mr. Cook"), sql(modelCode), sql(categoryFor(product)), sql(productTypeFor(product)),
    json(product.sourceTags), json(features), json(includedItems),
    sql(extracted.capacityValue), sql(extracted.capacityUnit), sql(extracted.material),
    sql(extracted.finish), sql(extracted.colour), sql(extracted.induction),
    sql(extracted.powerWatts), sql(extracted.burnerCount), sql(extracted.diameterCm),
    sql(extracted.baseThicknessMm),
    sql(warranty?.duration ?? null), sql(warranty?.text ?? null), sql(warranty?.sourceUrl ?? null),
    sql("unpublished"), sql(product.sourceUrl), sql(product.sourceCheckedAt), json(raw),
    sql(visible ? "published" : "draft"),
    sql(reviewReason),
    sql(`${product.displayName} — Mr. Cook | Bihari Ji Traders Kanpur`),
    sql(`Browse source-linked product details and available configurations for ${product.displayName} by Mr. Cook at Bihari Ji Traders, Kanpur Nagar.`),
  ];
  statements.push(`INSERT INTO products (id, slug, source_name, display_name, brand, model_code, category_id, product_type, tags_json, features_json, included_items_json, capacity_value, capacity_unit, material, finish, colour, induction_compatible, power_watts, burner_count, diameter_cm, base_thickness_mm, warranty_duration, warranty_text, warranty_source_url, mrp_status, source_url, source_checked_at, source_raw_json, visibility, needs_review_reason, seo_title, seo_description) VALUES (${productValues.join(", ")}) ON CONFLICT (model_code) DO NOTHING;`);

  const optionSpecs = (product.variantOptions || []).map((value) => ({ label: "Available configuration", value }));
  optionSpecs.forEach((spec, index) => {
    statements.push(`INSERT INTO product_specs (id, product_id, label, value, source_url, verified_at, entry_origin, sort_order) VALUES (${sql(`${productId}-option-${index + 1}`)}, ${sql(productId)}, ${sql(spec.label)}, ${sql(spec.value)}, ${sql(product.sourceUrl)}, ${sql(product.sourceCheckedAt)}, 'official_source', ${index + 1}) ON CONFLICT (id) DO NOTHING;`);
  });

  const extraSpecs = Array.isArray(product.specs) ? product.specs : [];
  extraSpecs.forEach((spec, index) => {
    statements.push(`INSERT INTO product_specs (id, product_id, label, value, source_url, verified_at, entry_origin, sort_order) VALUES (${sql(`${productId}-spec-${index + 1}`)}, ${sql(productId)}, ${sql(spec.label)}, ${sql(spec.value)}, ${sql(product.sourceUrl)}, ${sql(product.sourceCheckedAt)}, 'official_source', ${100 + index + 1}) ON CONFLICT (id) DO NOTHING;`);
  });

  product.images.forEach((image, index) => {
    const localPath = path.join(root, "public", image.localUrl.replace(/^\//, ""));
    if (!fs.existsSync(localPath)) throw new Error(`Missing image asset: ${image.localUrl}`);
    const imageId = index === 0 ? `${productId}-primary-image` : `${productId}-image-${index + 1}`;
    const role = image.role || (index === 0 ? "primary" : "alternate");
    const sortOrder = typeof image.sortOrder === "number" ? image.sortOrder : index;
    statements.push(`INSERT INTO product_images (id, product_id, url, storage_key, alt, role, exact_model_match, source_url, rights_basis, verified_at, sort_order, width, height) VALUES (${sql(imageId)}, ${sql(productId)}, ${sql(image.localUrl)}, ${sql(image.storageKey)}, ${sql(image.alt)}, ${sql(role)}, true, ${sql(image.sourceUrl)}, ${sql(image.rightsBasis)}, ${sql(image.verifiedAt)}, ${sql(sortOrder)}, ${sql(image.width)}, ${sql(image.height)}) ON CONFLICT (id) DO NOTHING;`);
  });
}

statements.push(`COMMIT;`, "");
fs.mkdirSync(path.dirname(outputPath), { recursive: true });
fs.writeFileSync(outputPath, statements.join("\n"));
const totalImages = manifest.products.reduce((sum, p) => sum + p.images.length, 0);
console.log(`Wrote ${outputPath} (${manifest.products.length} families, ${manifest.products.filter((p) => p.images.length).length} image-backed, ${totalImages} images).`);
