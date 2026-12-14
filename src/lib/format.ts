export type MrpStatus = "verified" | "pending" | "unpublished";

export type VisibilityState = "draft" | "published" | "hidden";

export type BrandName =
  | "Hawkins"
  | "Futura"
  | "Miss Mary"
  | "Quik"
  | "Mr. Cook"
  | "Other/Unbranded";

/** Mr. Cook Shopify record IDs are internal catalogue keys, not manufacturer model codes. */
export function getPublicModelReference(
  brand: string,
  modelCode: string | null | undefined
): string | null {
  if (brand.trim().toLowerCase() === "mr. cook") return null;
  return modelCode?.trim() || null;
}

export function formatInrFromPaise(paise: number | null | undefined): string | null {
  if (paise == null || !Number.isFinite(paise) || paise <= 0) return null;
  const rupees = paise / 100;
  const hasDecimals = paise % 100 !== 0;
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: hasDecimals ? 2 : 0,
    maximumFractionDigits: hasDecimals ? 2 : 0,
  }).format(rupees);
}

/**
 * Only return a formatted MRP when `mrpStatus === 'verified'` and `mrpPaise > 0`.
 * Never display unverified, pending, or unpublished MRP on public pages.
 */
export function getDisplayMrp(
  mrpPaise: number | null | undefined,
  mrpStatus: string | null | undefined
): string | null {
  if (mrpStatus !== "verified") return null;
  return formatInrFromPaise(mrpPaise);
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .replace(/-{2,}/g, "-");
}

export function normalizeModelCode(input: string): string {
  return input.replace(/[^a-zA-Z0-9]/g, "").toUpperCase();
}

/**
 * Strictly normalize and validate an international E.164 phone number.
 * - Rejects malformed `+91` numbers that do not have 10 digits after `+91`
 *   (e.g. `+ 9129897487` which strips to `+9129897487` with only 8 subscriber digits).
 * - Normalizes 10-digit Indian mobile numbers (`[6-9]\d{9}`) to `+91...`.
 * - Normalizes `0` + 10-digit Indian numbers to `+91...`.
 * Returns E.164 (`+919129897487`) or `null` if invalid.
 */
export function normalizeInternationalPhone(
  raw: string | null | undefined
): string | null {
  if (!raw) return null;
  const compact = raw.trim().replace(/[\s()-]/g, "");
  if (!compact) return null;

  if (compact.startsWith("+")) {
    const digits = compact.slice(1);
    if (!/^\d+$/.test(digits)) return null;
    if (digits.startsWith("91")) {
      // Indian numbers under +91 must have exact 10 subscriber digits (12 digits total)
      if (!/^91[1-9]\d{9}$/.test(digits)) return null;
      return `+${digits}`;
    }
    if (digits.length < 8 || digits.length > 15) return null;
    return `+${digits}`;
  }

  const digits = compact.replace(/\D/g, "");
  if (/^[6-9]\d{9}$/.test(digits)) {
    return `+91${digits}`;
  }
  if (/^0[6-9]\d{9}$/.test(digits)) {
    return `+91${digits.slice(1)}`;
  }
  if (/^91[1-9]\d{9}$/.test(digits)) {
    return `+${digits}`;
  }
  return null;
}

export function sanitizePhoneDigits(raw: string | null | undefined): string | null {
  const e164 = normalizeInternationalPhone(raw);
  return e164 ? e164.slice(1) : null;
}

export function buildWhatsAppProductUrl(params: {
  whatsappNumber: string | null | undefined;
  productName: string;
  modelCode?: string | null;
  productUrl: string;
}): string | null {
  const digits = sanitizePhoneDigits(params.whatsappNumber);
  if (!digits) return null;
  const modelReference = params.modelCode?.trim();
  const productLabel = modelReference
    ? `${params.productName} (Model: ${modelReference})`
    : params.productName;
  const message = `Hello Bihari Ji Traders, I would like information about ${productLabel}.\nProduct page: ${params.productUrl}`;
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export function buildTelUrl(callNumber: string | null | undefined): string | null {
  const e164 = normalizeInternationalPhone(callNumber);
  if (!e164) return null;
  return `tel:${e164}`;
}

export function formatDisplayPhone(raw: string | null | undefined): string | null {
  const e164 = normalizeInternationalPhone(raw);
  if (!e164) return null;
  if (e164.startsWith("+91") && e164.length === 13) {
    return `+91 ${e164.slice(3)}`;
  }
  return e164;
}

export function safeJsonParse<T>(raw: string | null | undefined, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function formatIsoDate(iso: string | null | undefined): string | null {
  if (!iso) return null;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  }).format(date);
}
