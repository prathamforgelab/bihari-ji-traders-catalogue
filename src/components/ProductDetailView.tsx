import Link from "next/link";
import {
  FileText,
  ShieldCheck,
  ExternalLink,
  MessageCircle,
  Phone,
  Flame,
  CheckCircle2,
  MapPin,
  Clock,
  Scale,
  PackageCheck,
} from "lucide-react";
import type { ProductDetailData } from "@/lib/catalog-queries";
import type { SiteSettingsRow } from "@/db";
import { brandToSlug } from "@/db/taxonomy";
import {
  buildTelUrl,
  buildWhatsAppProductUrl,
  formatDisplayPhone,
  formatIsoDate,
  getDisplayMrp,
  getPublicModelReference,
  safeJsonParse,
} from "@/lib/format";
import { ProductGallery } from "@/components/ProductGallery";
import { BasketControls } from "@/components/BasketControls";
import { ShortlistButton } from "@/components/ShortlistButton";
import { ProductCard } from "@/components/ProductCard";

const HAWKINS_GROUP_BRANDS = new Set(["hawkins", "futura", "miss mary", "quik"]);

export function ProductDetailView({
  detail,
  settings,
  isAdminPreview = false,
}: {
  detail: ProductDetailData;
  settings: SiteSettingsRow;
  isAdminPreview?: boolean;
}) {
  const { product, category, subcategory, images, specs, manuals, relatedProducts } =
    detail;
  const isHawkinsBrand = HAWKINS_GROUP_BRANDS.has(product.brand.toLowerCase());

  const displayMrp = getDisplayMrp(product.mrpPaise, product.mrpStatus);
  const publicModelReference = getPublicModelReference(
    product.brand,
    product.modelCode
  );
  const features = safeJsonParse<string[]>(product.featuresJson, []);
  const tags = safeJsonParse<string[]>(product.tagsJson, []);
  const includedItems = safeJsonParse<string[]>(product.includedItemsJson, []);

  const siteOrigin =
    process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/+$/, "") ||
    "https://biharijitraders.com";
  const canonicalProductUrl = `${siteOrigin}/product/${product.slug}`;
  const whatsappUrl = buildWhatsAppProductUrl({
    whatsappNumber: settings.whatsappNumber,
    productName: product.displayName,
    modelCode: publicModelReference,
    productUrl: canonicalProductUrl,
  });
  const telUrl = buildTelUrl(settings.callNumber);
  const displayCall = formatDisplayPhone(settings.callNumber);

  // Manufacturer Specifications Table (strictly separated from editorial guidance)
  const coreSpecs: Array<{ label: string; value: string }> = [
    { label: "Brand", value: product.brand },
    { label: "Category", value: category.name },
  ];
  if (publicModelReference)
    coreSpecs.unshift({ label: "Model Code", value: publicModelReference });
  if (subcategory) coreSpecs.push({ label: "Series", value: subcategory.name });
  if (product.productType)
    coreSpecs.push({ label: "Product Type", value: product.productType });
  if (product.capacityValue && product.capacityUnit)
    coreSpecs.push({
      label: "Capacity",
      value: `${product.capacityValue} ${product.capacityUnit}`,
    });
  if (product.diameterCm)
    coreSpecs.push({ label: "Diameter", value: `${product.diameterCm} cm` });
  if (product.baseDiameterMm)
    coreSpecs.push({
      label: "Base Flat Diameter",
      value: `${product.baseDiameterMm} mm`,
    });
  if (product.baseThicknessMm)
    coreSpecs.push({
      label: "Base / Body Thickness",
      value: `${product.baseThicknessMm} mm`,
    });
  if (product.material)
    coreSpecs.push({ label: "Material", value: product.material });
  if (product.finish)
    coreSpecs.push({ label: "Finish / Coating", value: product.finish });
  if (product.colour) coreSpecs.push({ label: "Colour", value: product.colour });
  if (product.inductionCompatible === "true")
    coreSpecs.push({
      label: "Cooktop Compatibility",
      value: "Gas & Induction Compatible",
    });
  else if (product.inductionCompatible === "false")
    coreSpecs.push({
      label: "Cooktop Compatibility",
      value: "Gas / Non-Induction",
    });
  if (product.powerWatts)
    coreSpecs.push({ label: "Power Rating", value: `${product.powerWatts} W` });
  if (product.burnerCount)
    coreSpecs.push({ label: "Burners", value: `${product.burnerCount}` });
  if (product.cookingCapacityGuidance)
    coreSpecs.push({
      label: "Ideal Family Size",
      value: product.cookingCapacityGuidance,
    });
  if (product.suitableUsage)
    coreSpecs.push({
      label: "Suitable Usage",
      value: product.suitableUsage,
    });
  if (product.productDimensions)
    coreSpecs.push({
      label: "Product Dimensions (LxWxH)",
      value: product.productDimensions,
    });
  if (product.cartonDimensions)
    coreSpecs.push({
      label: "Carton Dimensions (LxWxH)",
      value: product.cartonDimensions,
    });
  if (product.packedWeight)
    coreSpecs.push({ label: "Weight in Carton", value: product.packedWeight });
  if (product.netWeight)
    coreSpecs.push({ label: "Net Weight", value: product.netWeight });

  const seenSpecLabels = new Set(coreSpecs.map((s) => s.label.toLowerCase()));
  for (const s of specs) {
    const lblLower = s.label.toLowerCase();
    if (
      seenSpecLabels.has(lblLower) ||
      lblLower === "guarantee" ||
      (lblLower.includes("thickness") && product.baseThicknessMm) ||
      (lblLower.includes("diameter") && !lblLower.includes("base") && product.diameterCm) ||
      (lblLower.includes("carton dimensions") && product.cartonDimensions) ||
      (lblLower.includes("product dimensions") && product.productDimensions) ||
      (lblLower.includes("weight in carton") && product.packedWeight) ||
      (lblLower === "capacity" && product.capacityValue) ||
      (lblLower.includes("power consumption") && product.powerWatts)
    ) {
      continue;
    }
    seenSpecLabels.add(lblLower);
    coreSpecs.push({
      label: s.label,
      value: s.unit ? `${s.value} ${s.unit}` : s.value,
    });
  }

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.displayName,
    ...(publicModelReference
      ? { sku: publicModelReference, mpn: publicModelReference }
      : {}),
    brand: {
      "@type": "Brand",
      name: product.brand,
    },
    category: category.name,
    url: canonicalProductUrl,
    image: images.map((img) =>
      img.url.startsWith("http") ? img.url : `${siteOrigin}${img.url}`
    ),
    description:
      product.buyingGuidance ||
      `${product.displayName} by ${product.brand}.`,
  };

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: siteOrigin },
      {
        "@type": "ListItem",
        position: 2,
        name: category.name,
        item: `${siteOrigin}/category/${category.slug}`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: product.displayName,
        item: canonicalProductUrl,
      },
    ],
  };

  const comparisonModels = relatedProducts.slice(0, 3);

  return (
    <div className="bg-[#FCFBF9] pb-14">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      {isAdminPreview && (
        <div className="border-b border-amber-300 bg-amber-50 px-4 py-2.5 text-center text-xs font-semibold text-amber-900">
          Owner Preview Mode — Record visibility is{" "}
          <span className="uppercase">{product.visibility}</span>.{" "}
          <Link
            href={`/admin/products/${product.id}`}
            className="underline hover:text-amber-950"
          >
            Return to Product Editor
          </Link>
        </div>
      )}

      {/* Breadcrumbs */}
      <div className="border-b border-stone-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-3 sm:px-6 lg:px-8">
          <nav aria-label="Breadcrumb" className="text-xs text-stone-500">
            <ol className="flex flex-wrap items-center gap-1.5">
              <li>
                <Link href="/" className="hover:text-[#B91C1C]">
                  Home
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li>
                <Link
                  href={`/category/${category.slug}`}
                  className="hover:text-[#B91C1C]"
                >
                  {category.name}
                </Link>
              </li>
              {subcategory && (
                <>
                  <li aria-hidden="true">/</li>
                  <li>
                    <Link
                      href={`/category/${category.slug}?subcategory=${encodeURIComponent(
                        subcategory.slug
                      )}`}
                      className="hover:text-[#B91C1C]"
                    >
                      {subcategory.name}
                    </Link>
                  </li>
                </>
              )}
              <li aria-hidden="true">/</li>
              <li className="font-medium text-stone-900">
                {product.displayName}
              </li>
            </ol>
          </nav>
        </div>
      </div>

      {/* Main Product Section */}
      <div className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Left: Gallery */}
          <div className="min-w-0 lg:col-span-6">
            <ProductGallery
              images={images}
              productName={product.displayName}
              modelCode={publicModelReference}
            />
          </div>

          {/* Right: Summary, MRP, Contact Actions & Highlights */}
          <div className="min-w-0 space-y-6 lg:col-span-6">
            <div className="space-y-3 border-b border-stone-200 pb-5">
              <div className="flex flex-wrap items-center gap-2">
                <Link
                  href={`/brand/${brandToSlug(product.brand)}`}
                  className="rounded-md bg-stone-900 px-2.5 py-1 text-xs font-semibold text-white hover:bg-stone-800"
                >
                  {product.brand}
                </Link>
                {publicModelReference && (
                  <span className="rounded-md border border-red-200 bg-red-50 px-2.5 py-1 font-mono text-xs font-bold text-[#B91C1C]">
                    Model: {publicModelReference}
                  </span>
                )}
                {product.inductionCompatible === "true" && (
                  <span className="inline-flex items-center gap-1 rounded-md border border-amber-200 bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-900">
                    <Flame className="h-3.5 w-3.5 text-amber-600" aria-hidden="true" />
                    Induction Compatible
                  </span>
                )}
              </div>

              <h1 className="font-display text-2xl font-extrabold tracking-tight text-stone-900 sm:text-3xl">
                {product.displayName}
              </h1>

              {product.sourceName !== product.displayName && (
                <p className="text-xs text-stone-500">
                  Official listing name: {product.sourceName}
                </p>
              )}

              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <BasketControls
                  variant="detail"
                  item={{
                    id: product.id,
                    slug: product.slug,
                    displayName: product.displayName,
                    modelCode: publicModelReference ?? "",
                    brand: product.brand,
                    imageUrl: images[0]?.url ?? null,
                    mrpPaise: product.mrpPaise,
                    mrpStatus: product.mrpStatus,
                  }}
                />
                <ShortlistButton
                  item={{
                    id: product.id,
                    slug: product.slug,
                    displayName: product.displayName,
                    modelCode: publicModelReference ?? "",
                    brand: product.brand,
                    imageUrl: images[0]?.url ?? null,
                  }}
                />
              </div>
            </div>

            {/* Official Manufacturer MRP & Store Contact Card */}
            <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-xs">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-stone-500">
                  Official Manufacturer MRP
                </p>
                {displayMrp ? (
                  <div className="mt-1">
                    <p className="font-mono text-3xl font-extrabold text-stone-900">
                      {displayMrp}
                    </p>
                    <p className="mt-0.5 text-xs text-stone-500">
                      Inclusive of all taxes • Verified{" "}
                      {formatIsoDate(product.mrpVerifiedAt) || "against official listing"}
                    </p>
                  </div>
                ) : (
                  <div className="mt-1">
                    <p className="text-sm font-semibold text-stone-700">
                      Official MRP not published
                    </p>
                    <p className="mt-0.5 text-xs text-stone-500">
                      Current manufacturer MRP is pending verification.
                    </p>
                  </div>
                )}
              </div>

              {/* Showroom Details & Direct Contact */}
              <div className="mt-4 space-y-3 border-t border-stone-100 pt-4">
                <div className="space-y-1 text-xs text-stone-600">
                  <p className="flex items-start gap-1.5 font-medium text-stone-800">
                    <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#B91C1C]" aria-hidden="true" />
                    <span>
                      {settings.storeName} —{" "}
                      {settings.streetAddress || settings.locationText}
                    </span>
                  </p>
                  {settings.businessHours && (
                    <p className="flex items-center gap-1.5 text-stone-500">
                      <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>Store Hours: {settings.businessHours}</span>
                    </p>
                  )}
                </div>

                {(whatsappUrl || telUrl) && (
                  <div className="flex flex-wrap gap-3 pt-1">
                    {whatsappUrl && (
                      <a
                        href={whatsappUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-800 sm:flex-none"
                      >
                        <MessageCircle className="h-4 w-4" aria-hidden="true" />
                        <span>WhatsApp {settings.storeName}</span>
                      </a>
                    )}
                    {telUrl && displayCall && (
                      <a
                        href={telUrl}
                        className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg border border-stone-300 bg-white px-4 py-2.5 text-sm font-semibold text-stone-900 transition hover:bg-stone-50 sm:flex-none"
                      >
                        <Phone className="h-4 w-4 text-[#B91C1C]" aria-hidden="true" />
                        <span>Call {displayCall}</span>
                      </a>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Manufacturer Product Highlights & Included Accessories */}
            {(features.length > 0 || includedItems.length > 0) && (
              <div className="space-y-4 rounded-2xl border border-stone-200 bg-white p-5">
                {features.length > 0 && (
                  <div>
                    <h2 className="font-display text-base font-bold text-stone-900">
                      Manufacturer Features
                    </h2>
                    <ul className="mt-2.5 space-y-2">
                      {features.map((feat, i) => (
                        <li
                          key={i}
                          className="flex items-start gap-2 text-sm text-stone-700"
                        >
                          <CheckCircle2
                            className="mt-0.5 h-4 w-4 shrink-0 text-[#B91C1C]"
                            aria-hidden="true"
                          />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {includedItems.length > 0 && (
                  <div className="border-t border-stone-100 pt-3">
                    <h2 className="flex items-center gap-1.5 font-display text-sm font-bold text-stone-900">
                      <PackageCheck className="h-4 w-4 text-[#B91C1C]" aria-hidden="true" />
                      <span>Included Accessories &amp; Components</span>
                    </h2>
                    <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-stone-700">
                      {includedItems.map((inc, idx) => (
                        <li key={idx}>{inc}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {tags.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 border-t border-stone-100 pt-3">
                    {tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full bg-stone-100 px-2.5 py-0.5 text-[11px] font-medium text-stone-700"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Editorial Buying Guidance (explicitly separated from manufacturer specs) */}
            {(product.buyingGuidance || product.suitableUsage || product.cookingCapacityGuidance) && (
              <div className="rounded-2xl border border-stone-200 bg-[#FAF7F3] p-5 space-y-2.5">
                <h2 className="font-display text-sm font-bold uppercase tracking-wider text-stone-900">
                  Editorial Buying Guidance
                </h2>
                {product.buyingGuidance && (
                  <p className="text-sm leading-relaxed text-stone-700">
                    {product.buyingGuidance}
                  </p>
                )}
                <div className="grid gap-2 pt-1 text-xs text-stone-600 sm:grid-cols-2">
                  {product.suitableUsage && (
                    <div className="rounded-lg border border-stone-200 bg-white p-2.5">
                      <span className="block font-semibold text-stone-900">
                        Suitable Usage
                      </span>
                      <span>{product.suitableUsage}</span>
                    </div>
                  )}
                  {product.cookingCapacityGuidance && (
                    <div className="rounded-lg border border-stone-200 bg-white p-2.5">
                      <span className="block font-semibold text-stone-900">
                        Ideal Family Size
                      </span>
                      <span>{product.cookingCapacityGuidance}</span>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Manufacturer Specifications, Guarantee & Manuals */}
        <div className="mt-10 grid gap-8 lg:grid-cols-12">
          <section className="rounded-2xl border border-stone-200 bg-white p-6 lg:col-span-7">
            <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-stone-200 pb-3">
              <h2 className="font-display text-lg font-bold text-stone-900">
                Manufacturer Specifications
              </h2>
              {product.sourceCheckedAt && (
                <span className="text-xs text-stone-500">
                  Verified {formatIsoDate(product.sourceCheckedAt)}
                </span>
              )}
            </div>

            <dl className="mt-4 divide-y divide-stone-100">
              {coreSpecs.map((row) => (
                <div
                  key={row.label}
                  className="grid grid-cols-1 gap-1 py-2.5 sm:grid-cols-3 sm:gap-4"
                >
                  <dt className="text-xs font-semibold uppercase tracking-wide text-stone-500">
                    {row.label}
                  </dt>
                  <dd className="text-sm font-medium text-stone-900 sm:col-span-2">
                    {row.value}
                  </dd>
                </div>
              ))}
            </dl>

            {product.sourceUrl && (
              <p className="mt-4 border-t border-stone-100 pt-3 text-xs text-stone-500">
                Source reference:{" "}
                <a
                  href={product.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-medium text-[#B91C1C] hover:underline"
                >
                  <span>Official {product.brand} Listing</span>
                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </a>
              </p>
            )}
          </section>

          <div className="space-y-6 lg:col-span-5">
            <section className="rounded-2xl border border-stone-200 bg-white p-6">
              <div className="flex items-center gap-2 text-stone-900">
                <ShieldCheck className="h-5 w-5 text-[#B91C1C]" aria-hidden="true" />
                <h2 className="font-display text-lg font-bold">
                  Official Guarantee Information
                </h2>
              </div>

              {product.warrantyText ? (
                <div className="mt-3 space-y-2.5">
                  {product.warrantyDuration && (
                    <span className="inline-block rounded-md bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-900">
                      Guarantee: {product.warrantyDuration}
                    </span>
                  )}
                  <p className="text-sm leading-relaxed text-stone-700">
                    {product.warrantyText}
                  </p>
                  {product.warrantySourceUrl && (
                    <a
                      href={product.warrantySourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#B91C1C] hover:underline"
                    >
                      <span>{product.brand} Guarantee Reference</span>
                      <ExternalLink className="h-3 w-3" aria-hidden="true" />
                    </a>
                  )}
                </div>
              ) : (
                <p className="mt-2 text-sm text-stone-600">
                  Refer to the written guarantee card supplied with this unit inside the carton.
                </p>
              )}
            </section>

            <section className="rounded-2xl border border-stone-200 bg-white p-6">
              <div className="flex items-center gap-2 text-stone-900">
                <FileText className="h-5 w-5 text-[#B91C1C]" aria-hidden="true" />
                <h2 className="font-display text-lg font-bold">
                  Manuals &amp; Supplementary Notes
                </h2>
              </div>

              {manuals.length > 0 ? (
                <ul className="mt-3 space-y-2.5">
                  {manuals.map((m) => (
                    <li key={m.id}>
                      <a
                        href={m.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group flex items-start justify-between gap-3 rounded-xl border border-stone-200 bg-[#FCFBF9] p-3 transition hover:border-[#B91C1C] hover:bg-white"
                      >
                        <div>
                          {m.isSupplementaryNote && (
                            <span className="mb-1 inline-block rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-amber-900">
                              Required Supplementary Note
                            </span>
                          )}
                          <p className="text-xs font-semibold text-stone-900 group-hover:text-[#B91C1C]">
                            {m.title}
                          </p>
                          {m.modelScope && (
                            <p className="mt-0.5 text-[11px] text-stone-500">
                              Scope: {m.modelScope} ({m.language} PDF)
                            </p>
                          )}
                        </div>
                        <ExternalLink
                          className="mt-0.5 h-4 w-4 shrink-0 text-stone-400 group-hover:text-[#B91C1C]"
                          aria-hidden="true"
                        />
                      </a>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-2 text-xs text-stone-600">
                  {isHawkinsBrand
                    ? "No dedicated PDF instruction manual is listed separately for this item; refer to the official Hawkins Cookbooks & Instructions index below."
                    : "No dedicated PDF instruction manual is listed separately for this item; refer to the printed instruction guide and guarantee card supplied with the product."}
                </p>
              )}

              {isHawkinsBrand && (
                <div className="mt-4 flex flex-wrap gap-3 border-t border-stone-100 pt-3 text-xs">
                  <a
                    href="https://www.hawkinscookers.com/cookbook.aspx"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-semibold text-stone-700 hover:text-[#B91C1C]"
                  >
                    <span>All Cookbooks</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                  <a
                    href="https://www.hawkinscookers.com/ProductRegistration.aspx"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-semibold text-stone-700 hover:text-[#B91C1C]"
                  >
                    <span>Register Product</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                  <a
                    href="https://www.buyhawkins.in/Sales_and_service_india.aspx"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-semibold text-stone-700 hover:text-[#B91C1C]"
                  >
                    <span>Authorized Service Centres</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              )}
            </section>
          </div>
        </div>

        {/* Compare Related Models */}
        {comparisonModels.length > 0 && (
          <section className="mt-12 rounded-2xl border border-stone-200 bg-white p-6">
            <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
              <div className="flex items-center gap-2">
                <Scale className="h-5 w-5 text-[#B91C1C]" aria-hidden="true" />
                <h2 className="font-display text-lg font-bold text-stone-900">
                  Compare with Related Models
                </h2>
              </div>
              <span className="text-xs text-stone-500">
                Side-by-side verified specification comparison
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-stone-200 text-left text-xs">
                <thead className="bg-stone-50">
                  <tr>
                    <th className="px-3 py-2.5 font-bold uppercase tracking-wider text-stone-600">
                      Attribute
                    </th>
                    <th className="bg-red-50/60 px-3 py-2.5 font-bold text-stone-900">
                      {product.displayName}
                    </th>
                    {comparisonModels.map((rm) => (
                      <th key={rm.id} className="px-3 py-2.5 font-semibold text-stone-800">
                        <Link
                          href={`/product/${rm.slug}`}
                          className="hover:text-[#B91C1C] hover:underline"
                        >
                          {rm.displayName}
                        </Link>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  <tr>
                    <td className="px-3 py-2 font-semibold text-stone-600">Brand</td>
                    <td className="bg-red-50/30 px-3 py-2 font-medium text-stone-900">
                      {product.brand}
                    </td>
                    {comparisonModels.map((rm) => (
                      <td key={rm.id} className="px-3 py-2 text-stone-700">
                        {rm.brand}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="px-3 py-2 font-semibold text-stone-600">
                      Capacity / Size
                    </td>
                    <td className="bg-red-50/30 px-3 py-2 font-medium text-stone-900">
                      {product.capacityValue && product.capacityUnit
                        ? `${product.capacityValue} ${product.capacityUnit}`
                        : product.diameterCm
                          ? `${product.diameterCm} cm`
                          : "—"}
                    </td>
                    {comparisonModels.map((rm) => (
                      <td key={rm.id} className="px-3 py-2 text-stone-700">
                        {rm.capacityValue && rm.capacityUnit
                          ? `${rm.capacityValue} ${rm.capacityUnit}`
                          : rm.diameterCm
                            ? `${rm.diameterCm} cm`
                            : "—"}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="px-3 py-2 font-semibold text-stone-600">Material</td>
                    <td className="bg-red-50/30 px-3 py-2 font-medium text-stone-900">
                      {product.material || "—"}
                    </td>
                    {comparisonModels.map((rm) => (
                      <td key={rm.id} className="px-3 py-2 text-stone-700">
                        {rm.material || "—"}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="px-3 py-2 font-semibold text-stone-600">Induction</td>
                    <td className="bg-red-50/30 px-3 py-2 font-medium text-stone-900">
                      {product.inductionCompatible === "true"
                        ? "Yes"
                        : product.inductionCompatible === "false"
                          ? "No"
                          : "—"}
                    </td>
                    {comparisonModels.map((rm) => (
                      <td key={rm.id} className="px-3 py-2 text-stone-700">
                        {rm.inductionCompatible === "true"
                          ? "Yes"
                          : rm.inductionCompatible === "false"
                            ? "No"
                            : "—"}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="px-3 py-2 font-semibold text-stone-600">
                      Thickness / Power
                    </td>
                    <td className="bg-red-50/30 px-3 py-2 font-medium text-stone-900">
                      {product.baseThicknessMm
                        ? `${product.baseThicknessMm} mm`
                        : product.powerWatts
                          ? `${product.powerWatts} W`
                          : "—"}
                    </td>
                    {comparisonModels.map((rm) => (
                      <td key={rm.id} className="px-3 py-2 text-stone-700">
                        {rm.baseThicknessMm
                          ? `${rm.baseThicknessMm} mm`
                          : rm.powerWatts
                            ? `${rm.powerWatts} W`
                            : "—"}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="px-3 py-2 font-semibold text-stone-600">
                      Official MRP
                    </td>
                    <td className="bg-red-50/30 px-3 py-2 font-mono font-bold text-stone-900">
                      {displayMrp || "Pending"}
                    </td>
                    {comparisonModels.map((rm) => (
                      <td
                        key={rm.id}
                        className="px-3 py-2 font-mono font-semibold text-stone-900"
                      >
                        {getDisplayMrp(rm.mrpPaise, rm.mrpStatus) || "Pending"}
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* Related Products Grid */}
        {relatedProducts.length > 0 && (
          <section className="mt-10 border-t border-stone-200 pt-8">
            <div className="mb-5 flex items-baseline justify-between">
              <h2 className="font-display text-xl font-bold text-stone-900">
                Related {category.name}
              </h2>
              <Link
                href={`/category/${category.slug}`}
                className="text-xs font-semibold text-[#B91C1C] hover:underline"
              >
                Explore all {category.name} →
              </Link>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {relatedProducts.map((rp) => (
                <ProductCard key={rp.id} product={rp} />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
