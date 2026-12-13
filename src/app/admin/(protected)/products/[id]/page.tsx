import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { asc, eq } from "drizzle-orm";
import {
  db,
  products,
  productSpecs,
  productImages,
  productManuals,
} from "@/db";
import { getAdminTaxonomyOptions } from "@/lib/admin-queries";
import { getAdminBrandOptions } from "@/lib/brand-queries";
import { ProductEditorForm } from "@/components/admin/ProductEditorForm";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Edit Product — Bihari Ji Traders Admin",
  robots: { index: false, follow: false },
};

export default async function EditAdminProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const [prodRows, taxonomy, specs, images, manuals, brandOptions] = await Promise.all([
    db.select().from(products).where(eq(products.id, id)).limit(1),
    getAdminTaxonomyOptions(),
    db
      .select()
      .from(productSpecs)
      .where(eq(productSpecs.productId, id))
      .orderBy(asc(productSpecs.sortOrder)),
    db
      .select()
      .from(productImages)
      .where(eq(productImages.productId, id))
      .orderBy(asc(productImages.sortOrder)),
    db.select().from(productManuals).where(eq(productManuals.productId, id)),
    getAdminBrandOptions(),
  ]);

  const product = prodRows[0];
  if (!product) notFound();

  return (
    <div className="mx-auto max-w-5xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="rounded bg-red-50 px-2 py-0.5 font-mono text-xs font-bold text-[#B91C1C]">
            {product.modelCode}
          </span>
          <h1 className="mt-1 font-display text-2xl font-extrabold text-stone-900">
            {product.displayName}
          </h1>
        </div>

        <Link
          href="/admin/products"
          className="text-xs font-semibold text-stone-600 hover:text-[#B91C1C]"
        >
          ← Back to Products
        </Link>
      </div>

      <ProductEditorForm
        mode="edit"
        initialProduct={product}
        initialSpecs={specs}
        initialImages={images}
        initialManuals={manuals}
        categories={taxonomy.categories}
        subcategories={taxonomy.subcategories}
        brandOptions={brandOptions}
      />
    </div>
  );
}
