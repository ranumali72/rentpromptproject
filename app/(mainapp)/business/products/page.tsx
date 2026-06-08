import type { Metadata } from "next";
import CatalogueIndex from "../_components/CatalogueIndex";

import { getPageMetadata } from "@/app/utils/getPageMetadata";

export async function generateMetadata(): Promise<Metadata> {
  return await getPageMetadata(
    "business-products",
    "Self-Hostable AI Products & Tools for Business | RentPrompts",
    "Own your AI stack with finished, self-hostable products ready to deploy on day one. Explore the Edge AI Box, HiringAnt, PrepOwl, AI Studio, and Model APIs.",
    "/business/products"
  );
}

export default function ProductsIndexPage() {
  return <CatalogueIndex kind="products" />;
}
