import type { Metadata } from "next";
import Link from "next/link";
import {
  getAdminTaxonomyOptions,
  listAdminProducts,
} from "@/lib/admin-queries";
import { AdminProductsTable } from "@/components/admin/AdminProductsTable";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Manage Products — Bihari Ji Traders Admin",
  robots: { index: false, follow: false },
};

function str(
  sp: Record<string, string | string[] | undefined>,
  k: string
): string | undefined {
  const v = sp[k];
  return typeof v === "string" && v.trim() ? v.trim() : undefined;
}

export default async function AdminProductsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const q = str(sp, "q");
  const visibility = str(sp, "visibility");
  const mrpStatus = str(sp, "mrpStatus");
  const brand = str(sp, "brand");
  const categoryId = str(sp, "categoryId");
  const reviewOnly = str(sp, "reviewOnly") === "1";
  const page = Math.max(parseInt(str(sp, "page") || "1", 10) || 1, 1);

  const [taxonomy, result] = await Promise.all([
    getAdminTaxonomyOptions(),
    listAdminProducts({
      q,
      visibility,
      mrpStatus,
      brand,
      categoryId,
      reviewOnly,
      page,
      pageSize: 25,
    }),
  ]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-stone-900">
            Catalogue Products &amp; Review Queue
          </h1>
          <p className="text-xs text-stone-600">
            Manage visibility, official MRP provenance, specifications, manuals, and imagery.
          </p>
        </div>

        <Link
          href="/admin/products/new"
          className="rounded-lg bg-[#B91C1C] px-4 py-2 text-xs font-semibold text-white hover:bg-[#991B1B]"
        >
          + Create Product
        </Link>
      </div>

      <AdminProductsTable
        items={result.items}
        total={result.total}
        page={result.page}
        totalPages={result.totalPages}
        categories={taxonomy.categories}
        filters={{
          q,
          visibility,
          mrpStatus,
          brand,
          categoryId,
          reviewOnly,
        }}
      />
    </div>
  );
}
