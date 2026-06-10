import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PRODUCTS } from "../../_data";
import LandingPage from "../../_components/LandingPage";

export function generateStaticParams() {
  return PRODUCTS.map((p) => ({ slug: p.slug }));
}

import { getPageMetadata } from "@/app/utils/getPageMetadata";

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const item = PRODUCTS.find((p) => p.slug === params.slug);
  if (!item) return { title: "Product not found — RentPrompts" };
  
  return await getPageMetadata(
    params.slug,
    item.seoTitle || `${item.name}${item.nameEm} — RentPrompts`,
    item.seoDescription || item.short,
    `/business/products/${params.slug}`
  );
}

export default function ProductPage({ params }: { params: { slug: string } }) {
  const item = PRODUCTS.find((p) => p.slug === params.slug);
  if (!item) notFound();
  return <LandingPage item={item} kind="products" />;
}
