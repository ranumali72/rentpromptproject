import type { Metadata } from "next";
import CatalogueIndex from "../_components/CatalogueIndex";

export const metadata: Metadata = {
  title: "Products — RentPrompts",
  description:
    "Finished, self-hostable AI products you can own — Edge AI Box, HiringAnt, PrepOwl, AI Studio, Channel Agents and Model APIs. Buy one, plug it in, self-host on day one.",
};

export default function ProductsIndexPage() {
  return <CatalogueIndex kind="products" />;
}
