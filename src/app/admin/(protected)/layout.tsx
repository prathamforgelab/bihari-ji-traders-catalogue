import React from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import {
  ExternalLink,
  FolderTree,
  History,
  Tags,
  LayoutDashboard,
  Package,
  PlusCircle,
  Settings,
} from "lucide-react";
import { getOwnerSession } from "@/lib/auth";
import { AdminSignOutButton } from "@/components/admin/AdminSignOutButton";

export const dynamic = "force-dynamic";

const navLinkClass =
  "inline-flex shrink-0 items-center gap-2 rounded-full px-3.5 py-2 text-xs font-semibold text-stone-700 transition hover:bg-white/80 hover:text-[var(--accent)]";

export default async function ProtectedAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getOwnerSession();
  if (!session) {
    redirect("/admin/login");
  }

  return (
    <div className="min-h-screen bg-[var(--page-bg)] text-[var(--ink)]">
      <header className="glass-nav sticky top-0 z-40">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#b91c1c] font-display text-xs font-bold tracking-wide text-white shadow-sm">
              BJT
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold tracking-tight text-[var(--ink)]">
                Bihari Ji Traders
              </p>
              <p className="truncate text-xs text-stone-500">
                Owner workspace · {session.email}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <Link
              href="/"
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-10 items-center gap-2 rounded-full border border-[var(--line)] bg-[var(--surface)] px-3.5 text-xs font-semibold text-[var(--ink)] transition hover:-translate-y-px hover:shadow-sm"
            >
              <span>View catalogue</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
            <AdminSignOutButton />
          </div>
        </div>

        <nav aria-label="Admin navigation" className="border-t border-[var(--line)]">
          <div className="mx-auto flex max-w-[1440px] items-center gap-1.5 overflow-x-auto px-4 py-2 sm:px-6 lg:px-8">
            <Link href="/admin" className={navLinkClass}>
              <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
              <span>Overview</span>
            </Link>
            <Link href="/admin/products" className={navLinkClass}>
              <Package className="h-4 w-4" aria-hidden="true" />
              <span>Products</span>
            </Link>
            <Link href="/admin/products/new" className={navLinkClass}>
              <PlusCircle className="h-4 w-4" aria-hidden="true" />
              <span>Add product</span>
            </Link>
            <Link href="/admin/taxonomy" className={navLinkClass}>
              <FolderTree className="h-4 w-4" aria-hidden="true" />
              <span>Categories</span>
            </Link>
            <Link href="/admin/brands" className={navLinkClass}>
              <Tags className="h-4 w-4" aria-hidden="true" />
              <span>Brands</span>
            </Link>
            <Link href="/admin/settings" className={navLinkClass}>
              <Settings className="h-4 w-4" aria-hidden="true" />
              <span>Settings</span>
            </Link>
            <Link href="/admin/audit" className={navLinkClass}>
              <History className="h-4 w-4" aria-hidden="true" />
              <span>Audit log</span>
            </Link>
          </div>
        </nav>
      </header>

      <main className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        {children}
      </main>
    </div>
  );
}
