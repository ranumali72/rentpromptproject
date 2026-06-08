import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SERVICES } from "../../_data";
import LandingPage from "../../_components/LandingPage";

export function generateStaticParams() {
  return SERVICES.map((s) => ({ slug: s.slug }));
}

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const item = SERVICES.find((s) => s.slug === params.slug);
  if (!item) return { title: "Service not found — RentPrompts" };
  return {
    title: `${item.name}${item.nameEm} — RentPrompts`,
    description: item.short,
  };
}

export default function ServicePage({ params }: { params: { slug: string } }) {
  const item = SERVICES.find((s) => s.slug === params.slug);
  if (!item) notFound();
  return <LandingPage item={item} kind="services" />;
}
