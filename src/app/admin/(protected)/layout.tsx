import React from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import {
  LayoutDashboard,
  Package,
  PlusCircle,
  Settings,
  History,
  ExternalLink,
  FolderTree,
} from "lucide-react";
import { getOwnerSession } from "@/lib/auth";
import { AdminSignOutButton } from "@/components/admin/AdminSignOutButton";

export const dynamic = "force-dynamic";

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
    <div className="min-h-screen bg-[#F6F4EF]">
      {/* Bright Top Admin Bar (No dark theme, no blue sidebar) */}
      <header className="border-b border-stone-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#B91C1C] font-display text-sm font-extrabold text-white">
              BJT
            </span>
            <div>
              <p className="font-display text-sm font-bold text-stone-900">
                Bihari Ji Traders — Catalogue Admin
              </p>
              <p className="text-xs text-stone-500">
                Signed in as <span className="font-medium text-stone-800">{session.email}</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              href="/"
              target="_blank"
              className="inline-flex items-center gap-1.5 rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-xs font-semibold text-stone-700 hover:bg-stone-50"
            >
              <span>View Storefront</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
            <AdminSignOutButton />
          </div>
        </div>

        <nav
          aria-label="Admin navigation"
          className="border-t border-stone-200 bg-[#F4F3F0]"
        >
          <div className="mx-auto flex max-w-7xl items-center gap-1 overflow-x-auto px-4 py-1.5 sm:px-6 lg:px-8">
            <Link
              href="/admin"
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-semibold text-stone-800 hover:bg-white hover:text-[#B91C1C]"
            >
              <LayoutDashboard className="h-3.5 w-3.5" />
              <span>Dashboard</span>
            </Link>
            <Link
              href="/admin/products"
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-semibold text-stone-800 hover:bg-white hover:text-[#B91C1C]"
            >
              <Package className="h-3.5 w-3.5" />
              <span>Products &amp; Review</span>
            </Link>
            <Link
              href="/admin/products/new"
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-semibold text-stone-800 hover:bg-white hover:text-[#B91C1C]"
            >
              <PlusCircle className="h-3.5 w-3.5" />
              <span>New Product</span>
            </Link>
            <Link
              href="/admin/taxonomy"
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-semibold text-stone-800 hover:bg-white hover:text-[#B91C1C]"
            >
              <FolderTree className="h-3.5 w-3.5" />
              <span>Categories</span>
            </Link>
            <Link
              href="/admin/settings"
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-semibold text-stone-800 hover:bg-white hover:text-[#B91C1C]"
            >
              <Settings className="h-3.5 w-3.5" />
              <span>Store Settings</span>
            </Link>
            <Link
              href="/admin/audit"
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-semibold text-stone-800 hover:bg-white hover:text-[#B91C1C]"
            >
              <History className="h-3.5 w-3.5" />
              <span>Audit Log</span>
            </Link>
          </div>
        </nav>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        {children}
      </main>
    </div>
  );
}
