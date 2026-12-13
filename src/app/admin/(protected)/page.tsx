import type { Metadata } from "next";
import Link from "next/link";
import {
  AlertTriangle,
  CheckCircle2,
  Clock3,
  Download,
  FileWarning,
  ImageOff,
  Package,
  ShieldCheck,
} from "lucide-react";
import { getAdminDashboardStats } from "@/lib/admin-queries";
import { formatIsoDate } from "@/lib/format";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Owner Dashboard — Bihari Ji Traders",
  robots: { index: false, follow: false },
};

function ProgressBar({ value, label }: { value: number; label: string }) {
  const safeValue = Math.min(Math.max(value, 0), 100);

  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuenow={safeValue}
      aria-valuemin={0}
      aria-valuemax={100}
      className="h-1.5 overflow-hidden rounded-full bg-stone-100"
    >
      <div
        className="h-full rounded-full bg-[var(--accent)] transition-[width] duration-500"
        style={{ width: safeValue + "%" }}
      />
    </div>
  );
}

const panelClass =
  "rounded-[1.35rem] border border-[var(--line)] bg-[var(--surface)] p-5 shadow-sm shadow-black/[0.025] sm:p-6";

export default async function AdminDashboardPage() {
  const stats = await getAdminDashboardStats();
  const verifiedCoverage =
    stats.totalProducts > 0
      ? Math.round((stats.verifiedMrpCount / stats.totalProducts) * 100)
      : 0;

  return (
    <div className="space-y-6 sm:space-y-8">
      <section className="relative isolate overflow-hidden rounded-[1.8rem] bg-gradient-to-br from-[#1c1b1d] via-[#29272a] to-[#542b30] px-5 py-7 text-white shadow-lg shadow-black/10 sm:px-8 sm:py-9">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 -top-28 -z-10 h-80 w-80 rounded-full bg-rose-400/15 blur-3xl"
        />
        <div className="flex flex-col gap-7 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <span className="inline-flex rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-white/75">
              Owner workspace
            </span>
            <h1 className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">
              Catalogue overview
            </h1>
            <p className="mt-2 max-w-xl text-sm leading-6 text-white/70 sm:text-base">
              Review product records, manufacturer details, and media quality across your catalogue.
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <a
              href="/api/admin/backup"
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 text-xs font-semibold text-white transition hover:bg-white/15"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              Download backup
            </a>
            <Link
              href="/admin/products?reviewOnly=1"
              className="inline-flex min-h-11 items-center justify-center rounded-full bg-white px-4 text-xs font-semibold text-stone-900 transition hover:bg-stone-100"
            >
              Review queue
            </Link>
            <Link
              href="/admin/products/new"
              className="inline-flex min-h-11 items-center justify-center rounded-full bg-[#c9444e] px-4 text-xs font-semibold text-white transition hover:bg-[#b93842]"
            >
              Add product
            </Link>
          </div>
        </div>
      </section>

      <section aria-label="Catalogue summary" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <article className="rounded-[1.35rem] border border-[var(--line)] bg-[var(--surface)] p-5 shadow-sm shadow-black/[0.025]">
          <div className="flex items-center justify-between gap-3">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-stone-500">All products</p>
            <span className="rounded-xl bg-stone-100 p-2 text-stone-700">
              <Package className="h-4 w-4" aria-hidden="true" />
            </span>
          </div>
          <p className="mt-4 font-mono text-3xl font-semibold tracking-tight text-[var(--ink)]">{stats.totalProducts}</p>
          <p className="mt-1 text-xs text-stone-500">
            {stats.publishedCount} published · {stats.draftCount} draft · {stats.hiddenCount} hidden
          </p>
        </article>

        <article className="rounded-[1.35rem] border border-[var(--line)] bg-[var(--surface)] p-5 shadow-sm shadow-black/[0.025]">
          <div className="flex items-center justify-between gap-3">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-stone-500">Verified MRP</p>
            <span className="rounded-xl bg-emerald-50 p-2 text-emerald-700">
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            </span>
          </div>
          <p className="mt-4 font-mono text-3xl font-semibold tracking-tight text-[var(--ink)]">{stats.verifiedMrpCount}</p>
          <p className="mt-1 text-xs text-stone-500">
            {stats.pendingMrpCount} pending · {stats.unpublishedMrpCount} unpublished
          </p>
        </article>

        <article className="rounded-[1.35rem] border border-[var(--line)] bg-[var(--surface)] p-5 shadow-sm shadow-black/[0.025]">
          <div className="flex items-center justify-between gap-3">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-stone-500">Active brands</p>
            <span className="rounded-xl bg-rose-50 p-2 text-rose-700">
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            </span>
          </div>
          <p className="mt-4 font-mono text-3xl font-semibold tracking-tight text-[var(--ink)]">{stats.byBrand.length}</p>
          <p className="mt-1 text-xs text-stone-500">
            Across {stats.byCategory.length} product categories
          </p>
        </article>

        <article className="rounded-[1.35rem] border border-[var(--line)] bg-[var(--surface)] p-5 shadow-sm shadow-black/[0.025]">
          <div className="flex items-center justify-between gap-3">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-stone-500">MRP coverage</p>
            <span className="rounded-xl bg-sky-50 p-2 text-sky-700">
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            </span>
          </div>
          <p className="mt-4 font-mono text-3xl font-semibold tracking-tight text-[var(--ink)]">{verifiedCoverage}%</p>
          <p className="mt-1 text-xs text-stone-500">Products with a verified manufacturer price</p>
        </article>
      </section>

      <section className="grid gap-4 xl:grid-cols-[1.05fr_1.4fr]">
        <div className={panelClass}>
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-stone-500">Review signals</p>
              <h2 className="mt-1 text-lg font-semibold tracking-tight text-[var(--ink)]">Items to check</h2>
            </div>
            <AlertTriangle className="mt-1 h-5 w-5 text-amber-600" aria-hidden="true" />
          </div>
          <ul className="mt-5 divide-y divide-stone-100">
            <li className="flex items-center justify-between gap-3 py-3 text-sm">
              <span className="inline-flex items-center gap-2 text-stone-600">
                <ImageOff className="h-4 w-4 text-stone-400" aria-hidden="true" />
                Missing images
              </span>
              <strong className="font-mono text-[var(--ink)]">{stats.missingImageCount}</strong>
            </li>
            <li className="flex items-center justify-between gap-3 py-3 text-sm">
              <span className="inline-flex items-center gap-2 text-stone-600">
                <FileWarning className="h-4 w-4 text-stone-400" aria-hidden="true" />
                Missing detail specs
              </span>
              <strong className="font-mono text-[var(--ink)]">{stats.missingSpecsCount}</strong>
            </li>
            <li className="flex items-center justify-between gap-3 py-3 text-sm">
              <span className="inline-flex items-center gap-2 text-stone-600">
                <FileWarning className="h-4 w-4 text-stone-400" aria-hidden="true" />
                Missing manuals
              </span>
              <strong className="font-mono text-[var(--ink)]">{stats.missingManualCount}</strong>
            </li>
            <li className="flex items-center justify-between gap-3 py-3 text-sm">
              <span className="inline-flex items-center gap-2 text-stone-600">
                <Clock3 className="h-4 w-4 text-stone-400" aria-hidden="true" />
                MRP older than 90 days
              </span>
              <strong className="font-mono text-[var(--ink)]">{stats.staleMrpCount}</strong>
            </li>
          </ul>
          <Link
            href="/admin/products?reviewOnly=1"
            className="mt-3 inline-flex min-h-10 items-center rounded-full border border-[var(--line)] px-4 text-xs font-semibold text-[var(--ink)] transition hover:bg-stone-50"
          >
            Open review queue
          </Link>
        </div>

        <div className={panelClass}>
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-stone-500">Brand mix</p>
              <h2 className="mt-1 text-lg font-semibold tracking-tight text-[var(--ink)]">Products by brand</h2>
            </div>
            <Link href="/admin/products" className="text-xs font-semibold text-[var(--accent)] hover:underline">
              Manage products
            </Link>
          </div>
          <div className="mt-5 space-y-4">
            {stats.byBrand.map((brand) => {
              const share =
                stats.totalProducts > 0
                  ? Math.round((brand.count / stats.totalProducts) * 100)
                  : 0;

              return (
                <div key={brand.brand} className="space-y-2">
                  <div className="flex items-center justify-between gap-3 text-sm">
                    <Link
                      href={"/admin/products?brand=" + encodeURIComponent(brand.brand)}
                      className="font-medium text-[var(--ink)] hover:text-[var(--accent)]"
                    >
                      {brand.brand}
                    </Link>
                    <span className="font-mono text-xs text-stone-500">{brand.count}</span>
                  </div>
                  <ProgressBar value={share} label={brand.brand + " share of catalogue"} />
                </div>
              );
            })}
            {stats.byBrand.length === 0 && (
              <p className="py-6 text-sm text-stone-500">No brand records are available yet.</p>
            )}
          </div>
        </div>
      </section>

      <section className="grid gap-4 xl:grid-cols-2">
        <div className={panelClass}>
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-stone-500">Taxonomy</p>
              <h2 className="mt-1 text-lg font-semibold tracking-tight text-[var(--ink)]">Products by category</h2>
            </div>
            <Link href="/admin/taxonomy" className="text-xs font-semibold text-[var(--accent)] hover:underline">
              Edit categories
            </Link>
          </div>
          <div className="mt-4 divide-y divide-stone-100">
            {stats.byCategory.map((category) => (
              <Link
                key={category.id}
                href={"/admin/products?categoryId=" + encodeURIComponent(category.id)}
                className="flex items-center justify-between gap-4 py-3 text-sm transition hover:text-[var(--accent)]"
              >
                <span className="font-medium text-[var(--ink)]">{category.name}</span>
                <span className="font-mono text-xs text-stone-500">{category.count}</span>
              </Link>
            ))}
            {stats.byCategory.length === 0 && (
              <p className="py-6 text-sm text-stone-500">No categories are available yet.</p>
            )}
          </div>
        </div>

        <div className={panelClass}>
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-stone-500">Import activity</p>
              <h2 className="mt-1 text-lg font-semibold tracking-tight text-[var(--ink)]">Official source imports</h2>
            </div>
          </div>
          {stats.recentImportRuns.length > 0 ? (
            <ul className="mt-4 divide-y divide-stone-100">
              {stats.recentImportRuns.map((run) => (
                <li key={run.id} className="py-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                    <span className="font-semibold text-[var(--ink)]">{run.sourceName}</span>
                    <time className="text-xs text-stone-500">{formatIsoDate(run.createdAt)}</time>
                  </div>
                  <p className="mt-1 text-xs leading-5 text-stone-500">
                    Scanned {run.totalScanned} · Inserted {run.insertedCount} · Updated {run.updatedCount} · Flagged {run.flaggedCount}
                  </p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-4 rounded-xl bg-stone-50 p-4 text-sm leading-6 text-stone-500">
              No import runs have been recorded yet. Use the catalogue import command after reviewing an official source.
            </p>
          )}
        </div>
      </section>

      <section className={panelClass}>
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-stone-500">Recent activity</p>
            <h2 className="mt-1 text-lg font-semibold tracking-tight text-[var(--ink)]">Audit log</h2>
          </div>
          <Link href="/admin/audit" className="text-xs font-semibold text-[var(--accent)] hover:underline">
            View all
          </Link>
        </div>
        {stats.recentAuditLogs.length > 0 ? (
          <ul className="mt-4 divide-y divide-stone-100">
            {stats.recentAuditLogs.slice(0, 8).map((log) => (
              <li key={log.id} className="flex flex-col gap-1 py-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-[var(--ink)]">
                    {log.action}{log.fieldChanged ? " (" + log.fieldChanged + ")" : ""}
                  </p>
                  <p className="truncate text-xs text-stone-500">
                    {log.actorEmail}{log.note ? " · " + log.note : ""}
                  </p>
                </div>
                <time className="shrink-0 text-xs text-stone-500">{formatIsoDate(log.createdAt)}</time>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-4 rounded-xl bg-stone-50 p-4 text-sm text-stone-500">No audit entries yet.</p>
        )}
      </section>
    </div>
  );
}
