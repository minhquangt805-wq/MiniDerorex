import { cache } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PRODUCTS, getProductBySlug } from "@/data/catalog";
import { ProductDetailClient } from "@/components/ProductDetailClient";
import { getShopProductBySlug } from "@/lib/serverStore";
import { getCleanProductCover, hasValidProductImage } from "@/lib/productImages";

export const dynamicParams = true;
const findProduct = cache(async (slug: string) => getProductBySlug(slug) || await getShopProductBySlug(slug));

export function generateStaticParams() {
  return PRODUCTS.filter(hasValidProductImage).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await findProduct(slug);
  if (!product) return {};

  const title = `${product.name} | DecoreX`;
  const description = product.shortDescription || `Xem ảnh, phân loại và giá của ${product.name} tại DecoreX.`;
  const url = `/san-pham/${product.slug}`;
  const image = getCleanProductCover(product);

  return {
    title,
    description,
    alternates: { canonical: url },
    robots: hasValidProductImage(product) ? undefined : { index: false, follow: true },
    openGraph: {
      title,
      description,
      url,
      siteName: "DecoreX",
      locale: "vi_VN",
      type: "website",
      images: image ? [{ url: image, alt: product.name }] : undefined,
    },
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await findProduct(slug);
  if (!product || !hasValidProductImage(product)) notFound();

  return <ProductDetailClient product={product} />;
}
