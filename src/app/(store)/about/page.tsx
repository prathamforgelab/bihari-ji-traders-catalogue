import type { Metadata } from "next";
import Link from "next/link";
import {
  MapPin,
  Phone,
  MessageCircle,
  BookOpen,
  ShieldCheck,
  ExternalLink,
  Clock,
} from "lucide-react";
import { getSiteSettings } from "@/lib/settings";
import { buildTelUrl, formatDisplayPhone, sanitizePhoneDigits } from "@/lib/format";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "About Bihari Ji Traders — Kanpur Nagar, Uttar Pradesh",
  description:
    "Store details for Bihari Ji Traders at 69/228, Danakhori, Bhusatoli, Kanpur Nagar, Uttar Pradesh (12 PM – 10 PM), official manufacturer support links, and guarantee information.",
  alternates: { canonical: "/about" },
};

export default async function AboutPage() {
  const settings = await getSiteSettings();
  const telUrl = buildTelUrl(settings.callNumber);
  const displayCall = formatDisplayPhone(settings.callNumber);
  const waDigits = sanitizePhoneDigits(settings.whatsappNumber);
  const waUrl = waDigits
    ? `https://wa.me/${waDigits}?text=${encodeURIComponent(
        `Hello ${settings.storeName}, I would like to enquire about your kitchenware catalogue.`
      )}`
    : null;

  return (
    <div className="bg-[#FCFBF9] py-10">
      <div className="mx-auto max-w-4xl space-y-8 px-4 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-stone-200 bg-white p-6 sm:p-8">
          <h1 className="font-display text-3xl font-extrabold text-stone-900">
            About {settings.storeName}
          </h1>
          <p className="mt-3 text-base leading-relaxed text-stone-700">
            {settings.aboutSummary}
          </p>
          <p className="mt-3 text-sm leading-relaxed text-stone-600">
            This public product discovery catalogue helps household buyers and trade dealers explore verified kitchenware ranges from Hawkins, Futura, Miss Mary, Quik, Mr. Cook, Glassware, and genuine spare parts — with verified model codes, official specifications, official Maximum Retail Price (MRP) when published, and direct links to official manuals and brand references.
          </p>
        </div>

        {/* Location & Contact */}
        <section
          id="location"
          className="rounded-2xl border border-stone-200 bg-white p-6 sm:p-8"
        >
          <div className="flex items-center gap-2 text-stone-900">
            <MapPin className="h-5 w-5 text-[#B91C1C]" aria-hidden="true" />
            <h2 className="font-display text-xl font-bold">
              Showroom Address, Hours &amp; Contact
            </h2>
          </div>

          <div className="mt-4 space-y-2 text-sm text-stone-700">
            <p className="font-semibold text-stone-900">{settings.storeName}</p>
            <p>{settings.streetAddress || settings.locationText}</p>
            {settings.businessHours && (
              <p className="flex items-center gap-2 text-xs font-medium text-stone-600">
                <Clock className="h-3.5 w-3.5 text-stone-500" aria-hidden="true" />
                <span>Hours: {settings.businessHours}</span>
              </p>
            )}
            {settings.publicEmail && (
              <p>
                Email:{" "}
                <a
                  href={`mailto:${settings.publicEmail}`}
                  className="font-medium text-[#B91C1C] hover:underline"
                >
                  {settings.publicEmail}
                </a>
              </p>
            )}
          </div>

          <div className="mt-5">
            {waUrl || telUrl ? (
              <div className="flex flex-wrap gap-3">
                {waUrl && (
                  <a
                    href={waUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-lg bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800"
                  >
                    <MessageCircle className="h-4 w-4" aria-hidden="true" />
                    <span>WhatsApp {settings.storeName}</span>
                  </a>
                )}
                {telUrl && displayCall && (
                  <a
                    href={telUrl}
                    className="inline-flex items-center gap-2 rounded-lg border border-stone-300 bg-white px-4 py-2.5 text-sm font-semibold text-stone-900 hover:bg-stone-50"
                  >
                    <Phone className="h-4 w-4 text-[#B91C1C]" aria-hidden="true" />
                    <span>Call {displayCall}</span>
                  </a>
                )}
              </div>
            ) : (
              <p className="rounded-lg bg-stone-50 p-3.5 text-xs text-stone-600">
                Store contact numbers can be configured by the owner in Admin Settings.
              </p>
            )}
          </div>
        </section>

        {/* Official Support & Manuals */}
        <section
          id="support"
          className="rounded-2xl border border-stone-200 bg-white p-6 sm:p-8"
        >
          <div className="flex items-center gap-2 text-stone-900">
            <BookOpen className="h-5 w-5 text-[#B91C1C]" aria-hidden="true" />
            <h2 className="font-display text-xl font-bold">
              Official Hawkins Support &amp; Guarantee
            </h2>
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-stone-200 bg-[#FCFBF9] p-4">
              <div className="flex items-center gap-2 text-sm font-bold text-stone-900">
                <ShieldCheck className="h-4 w-4 text-[#B91C1C]" />
                <span>Guarantee Summary</span>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-stone-600">
                Hawkins pressure cookers and Futura hard anodised cookware carry a five-year manufacturer guarantee from first purchase, while Futura nonstick cookware carries a two-year guarantee. Terms in the written guarantee card supplied inside each product carton always control.
              </p>
            </div>

            <div className="rounded-xl border border-stone-200 bg-[#FCFBF9] p-4 space-y-2 text-xs">
              <p className="font-bold text-stone-900 text-sm">Official Links</p>
              <ul className="space-y-1.5">
                <li>
                  <a
                    href="https://www.hawkinscookers.com/cookbook.aspx"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-medium text-[#B91C1C] hover:underline"
                  >
                    <span>Cookbooks &amp; Instruction Manuals</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </li>
                <li>
                  <a
                    href="https://www.hawkinscookers.com/ProductRegistration.aspx"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-medium text-[#B91C1C] hover:underline"
                  >
                    <span>Product Guarantee Registration</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </li>
                <li>
                  <a
                    href="https://www.buyhawkins.in/Sales_and_service_india.aspx"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-medium text-[#B91C1C] hover:underline"
                  >
                    <span>Authorized Service Centres (India)</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </li>
                <li>
                  <a
                    href="https://www.hawkinscookers.com/download/PriceList.pdf"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-medium text-[#B91C1C] hover:underline"
                  >
                    <span>Official Hawkins Domestic Price List PDF</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-6">
            <Link
              href="/catalogue"
              className="inline-flex items-center rounded-lg bg-[#B91C1C] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#991B1B]"
            >
              Explore Full Catalogue
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
