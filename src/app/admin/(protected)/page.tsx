import type { Metadata } from "next";
import Link from "next/link";
import {
  AlertTriangle,
  CheckCircle2,
  Package,
  ImageOff,
  FileWarning,
  ShieldCheck,
  Download,
} from "lucide-react";
import { getAdminDashboardStats } from "@/lib/admin-queries";
import { formatIsoDate } from "@/lib/format";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Owner Dashboard — Bihari Ji Traders",
  robots: { index: false, follow: false },
};

export default async function AdminDashboardPage() {
  const stats = await getAdminDashboardStats();

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-stone-900">
            Catalogue Verification &amp; Operations Overview
          </h1>
          <p className="mt-1 text-sm text-stone-600">
            Monitor product visibility, verified MRP health, imagery &amp; manual coverage, and source gaps.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <a
            href="/api/admin/backup"
            className="inline-flex items-center gap-1.5 rounded-lg border border-stone-300 bg-white px-4 py-2 text-xs font-semibold text-stone-800 hover:bg-stone-50"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Download JSON Backup</span>
          </a>
          <Link
            href="/admin/products?reviewOnly=1"
            className="rounded-lg border border-amber-300 bg-amber-50 px-4 py-2 text-xs font-semibold text-amber-900 hover:bg-amber-100"
          >
            Open Review Queue
          </Link>
          <Link
            href="/admin/products/new"
            className="rounded-lg bg-[#B91C1C] px-4 py-2 text-xs font-semibold text-white hover:bg-[#991B1B]"
          >
            + Add Product
          </Link>
        </div>
      </div>

      {/* Primary KPI Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-stone-200 bg-white p-5">
          <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-stone-500">
            <span>Total Catalogue</span>
            <Package className="h-4 w-4 text-stone-400" />
          </div>
          <p className="mt-2 font-mono text-3xl font-extrabold text-stone-900">
            {stats.totalProducts}
          </p>
          <p className="mt-1 text-xs text-stone-600">
            {stats.publishedCount} published • {stats.draftCount} draft •{" "}
            {stats.hiddenCount} hidden
          </p>
        </div>

        <div className="rounded-xl border border-stone-200 bg-white p-5">
          <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-stone-500">
            <span>MRP Status</span>
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="mt-2 font-mono text-3xl font-extrabold text-stone-900">
            {stats.verifiedMrpCount}
          </p>
          <p className="mt-1 text-xs text-stone-600">
            verified • {stats.pendingMrpCount} pending •{" "}
            {stats.unpublishedMrpCount} unpublished
          </p>
        </div>

        <div className="rounded-xl border border-stone-200 bg-white p-5">
          <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-stone-500">
            <span>Public Catalog Coverage</span>
            <ShieldCheck className="h-4 w-4 text-emerald-700" />
          </div>
          <p className="mt-2 font-mono text-3xl font-extrabold text-stone-900">
            {stats.totalProducts > 0
              ? `${Math.round((stats.verifiedMrpCount / stats.totalProducts) * 100)}%`
              : "0%"}
          </p>
          <p className="mt-1 text-xs text-stone-600">
            {stats.byCategory.length} categories • {stats.byBrand.length} brands active
          </p>
        </div>

        <div className="rounded-xl border border-stone-200 bg-white p-5">
          <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-stone-500">
            <span>Verification Gaps</span>
            <AlertTriangle className="h-4 w-4 text-[#B91C1C]" />
          </div>
          <div className="mt-2 space-y-1 text-xs text-stone-700">
            <p className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1">
                <ImageOff className="h-3.5 w-3.5 text-stone-400" />
                Missing images:
              </span>
              <strong className="font-mono">{stats.missingImageCount}</strong>
            </p>
            <p className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1">
                <FileWarning className="h-3.5 w-3.5 text-stone-400" />
                Missing detail specs:
              </span>
              <strong className="font-mono">{stats.missingSpecsCount}</strong>
            </p>
            <p className="flex items-center justify-between">
              <span>Missing manuals:</span>
              <strong className="font-mono">{stats.missingManualCount}</strong>
            </p>
            <p className="flex items-center justify-between">
              <span>Stale MRP (&gt;90d):</span>
              <strong className="font-mono">{stats.staleMrpCount}</strong>
            </p>
          </div>
        </div>
      </div>

      {/* Brand & Category Breakdown */}
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-xl border border-stone-200 bg-white p-5">
          <h2 className="font-display text-base font-bold text-stone-900">
            Products by Brand
          </h2>
          <div className="mt-3 divide-y divide-stone-100">
            {stats.byBrand.map((b) => (
              <div
                key={b.brand}
                className="flex items-center justify-between py-2 text-sm"
              >
                <Link
                  href={`/admin/products?brand=${encodeURIComponent(b.brand)}`}
                  className="font-medium text-stone-800 hover:text-[#B91C1C]"
                >
                  {b.brand}
                </Link>
                <span className="font-mono font-bold text-stone-900">
                  {b.count}
                </span>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-xl border border-stone-200 bg-white p-5">
          <h2 className="font-display text-base font-bold text-stone-900">
            Products by Category
          </h2>
          <div className="mt-3 divide-y divide-stone-100">
            {stats.byCategory.map((c) => (
              <div
                key={c.id}
                className="flex items-center justify-between py-2 text-sm"
              >
                <Link
                  href={`/admin/products?categoryId=${encodeURIComponent(c.id)}`}
                  className="font-medium text-stone-800 hover:text-[#B91C1C]"
                >
                  {c.name}
                </Link>
                <span className="font-mono font-bold text-stone-900">
                  {c.count}
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Recent Import Runs & Recent Audit Logs */}
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-xl border border-stone-200 bg-white p-5">
          <h2 className="font-display text-base font-bold text-stone-900">
            Recent Official Source Imports
          </h2>
          {stats.recentImportRuns.length > 0 ? (
            <ul className="mt-3 divide-y divide-stone-100 text-xs">
              {stats.recentImportRuns.map((run) => (
                <li key={run.id} className="py-2.5">
                  <div className="flex items-center justify-between font-semibold text-stone-900">
                    <span>{run.sourceName}</span>
                    <span className="text-stone-500">
                      {formatIsoDate(run.createdAt)}
                    </span>
                  </div>
                  <p className="mt-0.5 text-stone-600">
                    Scanned {run.totalScanned} • Inserted {run.insertedCount} •
                    Updated {run.updatedCount} • Flagged {run.flaggedCount}
                  </p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-3 text-xs text-stone-500">
              No imports recorded yet. Run <code className="font-mono">npm run catalog:import</code>.
            </p>
          )}
        </section>

        <section className="rounded-xl border border-stone-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-bold text-stone-900">
              Recent Audit Log
            </h2>
            <Link
              href="/admin/audit"
              className="text-xs font-semibold text-[#B91C1C] hover:underline"
            >
              View all →
            </Link>
          </div>
          {stats.recentAuditLogs.length > 0 ? (
            <ul className="mt-3 divide-y divide-stone-100 text-xs">
              {stats.recentAuditLogs.slice(0, 8).map((log) => (
                <li key={log.id} className="py-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-stone-900">
                      {log.action}
                      {log.fieldChanged ? ` (${log.fieldChanged})` : ""}
                    </span>
                    <span className="text-stone-500">
                      {formatIsoDate(log.createdAt)}
                    </span>
                  </div>
                  <p className="truncate text-stone-600">
                    {log.actorEmail}
                    {log.note ? ` • ${log.note}` : ""}
                  </p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-3 text-xs text-stone-500">No audit entries yet.</p>
          )}
        </section>
      </div>
    </div>
  );
}
