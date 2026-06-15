import type { Metadata } from "next";
import CatalogueIndex from "../_components/CatalogueIndex";

import { getPageMetadata } from "@/app/utils/getPageMetadata";

export async function generateMetadata(): Promise<Metadata> {
  return await getPageMetadata(
    "business-services",
    "Custom Enterprise Native AI Services | RentPrompts",
    "Partner with RentPrompts for custom AI engineering, infrastructure deployment, agentic workflows, core machine learning, and on-demand technical talent.",
    "/business/services"
  );
}

export default function ServicesIndexPage() {
  return <CatalogueIndex kind="services" />;
}
