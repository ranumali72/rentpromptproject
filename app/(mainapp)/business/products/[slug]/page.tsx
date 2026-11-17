import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PRODUCTS } from "../../_data";
import LandingPage from "../../_components/LandingPage";

export function generateStaticParams() {
  return PRODUCTS.map((p) => ({ slug: p.slug }));
}

import { getPageMetadata } from "@/app/utils/getPageMetadata";
import { CARD_IMAGES } from "@/app/utils/cardImages";

export async function generateMetadata(props: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const params = await props.params;
  const item = PRODUCTS.find((p) => p.slug === params.slug);
  if (!item) return { title: "Product not found" };

  return await getPageMetadata(
    params.slug,
    item.seoTitle || `${item.name}${item.nameEm}`,
    item.seoDescription || item.short,
    `/business/products/${params.slug}`,
    CARD_IMAGES[params.slug]
  );
}

export default async function ProductPage(props: { params: Promise<{ slug: string }> }) {
  const params = await props.params;
  const item = PRODUCTS.find((p) => p.slug === params.slug);
  if (!item) notFound();
  return <LandingPage item={item} kind="products" />;
}
