import type { Metadata } from "next";
import CatalogueIndex from "../_components/CatalogueIndex";

export const metadata: Metadata = {
  title: "Services — RentPrompts",
  description:
    "RentPrompts as your execution partner — infrastructure, agentic AI, core ML, content creation, automations and talent on demand. Your cloud or on-prem. Full control, full security.",
};

export default function ServicesIndexPage() {
  return <CatalogueIndex kind="services" />;
}
