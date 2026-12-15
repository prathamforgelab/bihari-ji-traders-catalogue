import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center bg-[#FCFBF9] px-4 py-16 text-center">
      <p className="font-mono text-xs font-bold uppercase tracking-widest text-[#B91C1C]">
        404 — Not Found
      </p>
      <h1 className="mt-2 font-display text-3xl font-extrabold text-stone-900">
        Catalogue Page Not Found
      </h1>
      <p className="mt-2 max-w-md text-sm text-stone-600">
        This model may be unpublished, moved, or the URL may be mistyped. Browse the full kitchenware catalogue below.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link
          href="/catalogue"
          className="rounded-lg bg-[#B91C1C] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#991B1B]"
        >
          Explore Catalogue
        </Link>
        <Link
          href="/"
          className="rounded-lg border border-stone-300 bg-white px-5 py-2.5 text-xs font-semibold text-stone-800 hover:bg-stone-50"
        >
          Back to Home
        </Link>
      </div>
    </div>
  );
}
