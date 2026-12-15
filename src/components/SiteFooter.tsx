import Link from "next/link";
import { MapPin, Phone, MessageCircle, ExternalLink, Clock } from "lucide-react";
import type { SiteSettingsRow } from "@/db";
import type { CategorySummary } from "@/lib/catalog-queries";
import { BRAND_OPTIONS, type BrandOption } from "@/db/taxonomy";
import { buildTelUrl, formatDisplayPhone, sanitizePhoneDigits } from "@/lib/format";

interface SiteFooterProps {
  settings: SiteSettingsRow;
  categories: CategorySummary[];
  brandOptions?: BrandOption[];
}

export function SiteFooter({ settings, categories, brandOptions }: SiteFooterProps) {
  const visibleBrands =
    brandOptions && brandOptions.length > 0
      ? brandOptions
      : BRAND_OPTIONS.map((b, i) => ({
          ...b,
          sortOrder: i + 1,
          isVisible: true,
        }));
  const telUrl = buildTelUrl(settings.callNumber);
  const displayCall = formatDisplayPhone(settings.callNumber);
  const waDigits = sanitizePhoneDigits(settings.whatsappNumber);
  const waGeneralUrl = waDigits
    ? `https://wa.me/${waDigits}?text=${encodeURIComponent(
        `Hello ${settings.storeName}, I have a catalogue enquiry regarding your kitchenware products.`
      )}`
    : null;

  return (
    <footer className="border-t border-stone-200 bg-[#F4F3F0] text-stone-700">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4">
          {/* Store identity */}
          <div className="space-y-3">
            <h2 className="font-display text-lg font-bold text-stone-900">
              {settings.storeName}
            </h2>
            <p className="text-sm leading-relaxed text-stone-600">
              {settings.aboutSummary}
            </p>
            <div className="flex items-start gap-2 text-sm text-stone-700">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#B91C1C]" aria-hidden="true" />
              <p className="text-xs font-medium leading-relaxed text-stone-800">
                {settings.streetAddress || settings.locationText}
              </p>
            </div>
            {settings.businessHours && (
              <div className="flex items-center gap-2 text-xs text-stone-600">
                <Clock className="h-3.5 w-3.5 shrink-0 text-stone-500" aria-hidden="true" />
                <span>Store Hours: {settings.businessHours}</span>
              </div>
            )}

            {(telUrl || waGeneralUrl || settings.publicEmail) && (
              <div className="flex flex-wrap gap-2 pt-1">
                {waGeneralUrl && (
                  <a
                    href={waGeneralUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-700/25 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-900 transition hover:bg-emerald-100"
                  >
                    <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>WhatsApp</span>
                  </a>
                )}
                {telUrl && displayCall && (
                  <a
                    href={telUrl}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-xs font-semibold text-stone-800 transition hover:bg-stone-50"
                  >
                    <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{displayCall}</span>
                  </a>
                )}
                {settings.publicEmail && (
                  <a
                    href={`mailto:${settings.publicEmail}`}
                    className="text-xs font-medium text-[#B91C1C] underline-offset-2 hover:underline"
                  >
                    {settings.publicEmail}
                  </a>
                )}
              </div>
            )}
          </div>

          {/* Categories */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-stone-900">
              Categories
            </h3>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <Link href="/catalogue" className="hover:text-[#B91C1C]">
                  Browse All Products
                </Link>
              </li>
              {categories.map((c) => (
                <li key={c.id}>
                  <Link href={`/category/${c.slug}`} className="hover:text-[#B91C1C]">
                    {c.name} ({c.publishedCount})
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Brands */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-stone-900">
              Official Brands
            </h3>
            <ul className="mt-3 space-y-2 text-sm">
              {visibleBrands.map((b) => (
                <li key={b.slug}>
                  <Link href={`/brand/${b.slug}`} className="hover:text-[#B91C1C]">
                    {b.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Official Brand Resources & Policies */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-stone-900">
              Information &amp; Official Resources
            </h3>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <Link href="/about" className="hover:text-[#B91C1C]">
                  About {settings.storeName}
                </Link>
              </li>
              <li>
                <Link href="/basket" className="hover:text-[#B91C1C]">
                  Product Basket
                </Link>
              </li>
              <li>
                <Link href="/saved" className="hover:text-[#B91C1C]">
                  Saved Product Shortlist
                </Link>
              </li>
              <li>
                <a
                  href="https://www.hawkinscookers.com/cookbook.aspx"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 hover:text-[#B91C1C]"
                >
                  <span>Hawkins Manuals &amp; Cookbooks</span>
                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </a>
              </li>
              <li>
                <a
                  href="https://www.hawkinscookers.com/ProductRegistration.aspx"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 hover:text-[#B91C1C]"
                >
                  <span>Hawkins Product Registration</span>
                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </a>
              </li>
              <li>
                <Link href="/privacy" className="hover:text-[#B91C1C]">
                  Privacy Notice
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-[#B91C1C]">
                  Catalogue Terms
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-stone-300/70 pt-6 text-xs text-stone-500 sm:flex-row sm:items-center">
          <p>
            © {new Date().getFullYear()} {settings.storeName} • Kanpur Nagar, Uttar Pradesh. Public kitchenware product discovery catalogue.
          </p>
          <Link
            href="/admin"
            className="text-xs font-medium text-stone-500 hover:text-stone-900"
          >
            Owner Administration
          </Link>
        </div>
      </div>
    </footer>
  );
}
