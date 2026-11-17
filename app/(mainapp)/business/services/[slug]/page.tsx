import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SERVICES } from "../../_data";
import LandingPage from "../../_components/LandingPage";

export function generateStaticParams() {
  return SERVICES.map((s) => ({ slug: s.slug }));
}

import { getPageMetadata } from "@/app/utils/getPageMetadata";
import { CARD_IMAGES } from "@/app/utils/cardImages";

export async function generateMetadata(props: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const params = await props.params;
  const item = SERVICES.find((s) => s.slug === params.slug);
  if (!item) return { title: "Service not found" };

  return await getPageMetadata(
    params.slug,
    item.seoTitle || `${item.name}${item.nameEm}`,
    item.seoDescription || item.short,
    `/business/services/${params.slug}`,
    CARD_IMAGES[params.slug]
  );
}

export default async function ServicePage(props: { params: Promise<{ slug: string }> }) {
  const params = await props.params;
  const item = SERVICES.find((s) => s.slug === params.slug);
  if (!item) notFound();
  return <LandingPage item={item} kind="services" />;
}
