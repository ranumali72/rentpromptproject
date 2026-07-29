import { getPageMetadata } from "@/app/utils/getPageMetadata";
import { jsonLdHtml } from "@/app/utils/jsonLd";
import PricingPage from "@/components/Price/pricingPage";

export async function generateMetadata() {
  return await getPageMetadata("pricing");
}

const SITE_URL = process.env.NEXT_PUBLIC_SERVER_URL ?? "https://rentprompts.com";

// Invisible structured data: the pricing tiers as an OfferCatalog. Tier names +
// descriptions only (no prices — those are Joule-based and computed dynamically
// in the client, so listing fixed prices here would drift). Server-rendered, no UI.
const pricingJsonLd = {
  "@context": "https://schema.org",
  "@type": "OfferCatalog",
  name: "RentPrompts Pricing Plans",
  url: `${SITE_URL}/pricing`,
  description:
    "RentPrompts pricing: a free tier plus Joule-based Starter, Creator and Enterprise plans for AI tools, prompt and app listings, and pro features.",
  itemListElement: [
    {
      "@type": "Offer",
      itemOffered: {
        "@type": "Service",
        name: "Free",
        description:
          "10 free Joules on signup, list prompts and assets, list public AI apps, apply to unlimited bounties, and an ad-free experience.",
      },
    },
    {
      "@type": "Offer",
      itemOffered: {
        "@type": "Service",
        name: "Starter",
        description:
          "Joule top-up plan for individual creators with access to AI models across the platform.",
      },
    },
    {
      "@type": "Offer",
      itemOffered: {
        "@type": "Service",
        name: "Creator",
        description:
          "Higher Joule plan for active creators who generate, list and sell at scale.",
      },
    },
    {
      "@type": "Offer",
      itemOffered: {
        "@type": "Service",
        name: "Enterprise",
        description:
          "AI consulting, custom models, API and UI integrations, unlimited private AI apps, and dedicated support.",
      },
    },
  ],
};

const Pricing: React.FC = () => {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdHtml(pricingJsonLd) }}
      />
      {/* Server-rendered, visually-hidden H1 guarantees one crawlable primary
          heading. The visible pricing UI (cards) is client-rendered, so without
          this the page shipped no H1. sr-only = no visual/layout change. */}
      <h1 className="sr-only">
        RentPrompts Pricing — AI Tools, Joules Plans &amp; Pro Features
      </h1>
      <PricingPage />
    </>
  );
};

export default Pricing;
