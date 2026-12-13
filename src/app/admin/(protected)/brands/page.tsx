import type { Metadata } from "next";
import { getAdminBrandOptions } from "@/lib/brand-queries";
import { BrandManager } from "@/components/admin/BrandManager";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Brand Registry — Bihari Ji Traders Admin",
  robots: { index: false, follow: false },
};

export default async function AdminBrandsPage() {
  const brands = await getAdminBrandOptions();
  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-2xl font-extrabold text-stone-900">Brand registry</h1>
        <p className="text-xs leading-5 text-stone-600">Add brands and manage their public descriptions, order, and visibility. Product records remain unchanged until an owner edits them.</p>
      </div>
      <BrandManager initialBrands={brands} />
    </div>
  );
}
