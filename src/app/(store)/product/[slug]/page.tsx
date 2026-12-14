import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPublishedProductBySlug } from "@/lib/catalog-queries";
import { getSiteSettings } from "@/lib/settings";
import { ProductDetailView } from "@/components/ProductDetailView";
import { getPublicModelReference } from "@/lib/format";

export const revalidate = 300;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const detail = await getPublishedProductBySlug(slug, false);
  if (!detail) return { title: "Product Not Found" };

  const { product, images } = detail;
  const modelReference = getPublicModelReference(product.brand, product.modelCode);
  const title =
    product.seoTitle ||
    `${product.displayName}${modelReference ? ` (${modelReference})` : ""} — ${product.brand}`;
  const description =
    product.seoDescription ||
    `Browse source-linked product details for ${product.displayName} by ${product.brand} at Bihari Ji Traders, Kanpur Nagar.`;

  return {
    title,
    description,
    alternates: {
      canonical: `/product/${product.slug}`,
    },
    robots: { index: true, follow: true },
    openGraph: {
      title,
      description,
      type: "website",
      images: images[0]?.url ? [{ url: images[0].url, alt: images[0].alt }] : [],
    },
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [detail, settings] = await Promise.all([
    getPublishedProductBySlug(slug, false),
    getSiteSettings(),
  ]);

  if (!detail) notFound();

  return <ProductDetailView detail={detail} settings={settings} />;
}
