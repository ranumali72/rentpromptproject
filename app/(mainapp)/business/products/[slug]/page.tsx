import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PRODUCTS } from "../../_data";
import LandingPage from "../../_components/LandingPage";

export function generateStaticParams() {
  return PRODUCTS.map((p) => ({ slug: p.slug }));
}

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const item = PRODUCTS.find((p) => p.slug === params.slug);
  if (!item) return { title: "Product not found — RentPrompts" };
  return {
    title: `${item.name}${item.nameEm} — RentPrompts`,
    description: item.short,
  };
}

export default function ProductPage({ params }: { params: { slug: string } }) {
  const item = PRODUCTS.find((p) => p.slug === params.slug);
  if (!item) notFound();
  return <LandingPage item={item} kind="products" />;
}
