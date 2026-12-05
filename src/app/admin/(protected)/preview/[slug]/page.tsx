import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPublishedProductBySlug } from "@/lib/catalog-queries";
import { getSiteSettings } from "@/lib/settings";
import { ProductDetailView } from "@/components/ProductDetailView";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Draft Preview — Bihari Ji Traders Admin",
  robots: { index: false, follow: false },
};

export default async function AdminProductPreviewPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [detail, settings] = await Promise.all([
    getPublishedProductBySlug(slug, true),
    getSiteSettings(),
  ]);

  if (!detail) notFound();

  return (
    <ProductDetailView
      detail={detail}
      settings={settings}
      isAdminPreview
    />
  );
}
