import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Notice",
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="rounded-2xl border border-stone-200 bg-white p-6 sm:p-8 space-y-4 text-sm leading-relaxed text-stone-700">
        <h1 className="font-display text-2xl font-extrabold text-stone-900">
          Privacy Notice
        </h1>
        <p>
          Bihari Ji Traders operates this website purely as a product discovery catalogue. We do not run third-party advertising trackers, behavioral profiling scripts, or public user registration.
        </p>
        <p>
          The optional Product Basket and Saved Shortlist store your selected catalogue items exclusively inside your own browser&apos;s <code className="rounded bg-stone-100 px-1 py-0.5 font-mono text-xs">localStorage</code> and never transmit customer profiles or checkout details to external servers. Only stored item IDs are sent to our catalogue endpoint to verify that items remain published.
        </p>
        <p>
          Strictly necessary HTTP-only session cookies are used solely for authenticated access by the single store owner inside the private administration console.
        </p>
        <p>
          If you initiate a WhatsApp message or telephone call using configured contact links, your interaction is governed by WhatsApp or your telecom carrier&apos;s privacy terms.
        </p>
      </div>
    </div>
  );
}
