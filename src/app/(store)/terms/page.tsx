import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Catalogue Terms",
  alternates: { canonical: "/terms" },
};

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="rounded-2xl border border-stone-200 bg-white p-6 sm:p-8 space-y-4 text-sm leading-relaxed text-stone-700">
        <h1 className="font-display text-2xl font-extrabold text-stone-900">
          Catalogue Terms &amp; Disclaimers
        </h1>
        <p>
          This site is a public product discovery catalogue for Bihari Ji Traders (69/228, Danakhori, Bhusatoli, Kanpur Nagar, Uttar Pradesh, India). Visitors may prepare an informational basket list in their browser; no online checkout, payment processing, or binding sale occurs through this website.
        </p>
        <p>
          Displayed prices represent the verified official Manufacturer Maximum Retail Price (MRP), inclusive of all taxes in Indian Rupees, cross-checked against official manufacturer documentation on the recorded verification date when available.
        </p>
        <p>
          Product specifications, instruction manuals, and guarantee statements are referenced from official manufacturer sources; the printed documentation and guarantee card enclosed in each retail carton remain authoritative.
        </p>
      </div>
    </div>
  );
}
