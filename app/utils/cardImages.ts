/**
 * Dedicated 1200-wide share/card images for RentPrompts' own offerings, keyed by slug.
 * Used as og:image by the product page (/product/[slug] override) and the business landing
 * pages (/business/products/[slug], /business/services/[slug]), which have no uploaded media.
 */
export const CARD_IMAGES: Record<string, string> = {
  "model-apis": "https://assets.rentprompts.com/model-apis-af241b45fab0.webp",
  "infrastructure": "https://assets.rentprompts.com/infrastructure-6448cdf538a7.webp",
  "hiringant": "https://assets.rentprompts.com/hiringant-195aa573a5fc.webp",
  "edge-ai-box": "https://assets.rentprompts.com/edge-ai-box-457f38cdc9e2.webp",
  "core-ml": "https://assets.rentprompts.com/core-ml-eeec30e8a085.webp",
  "content": "https://assets.rentprompts.com/content-ad97dcd9c133.webp",
  "channel-agents": "https://assets.rentprompts.com/channel-agents-cf52f56d901b.webp",
  "automations": "https://assets.rentprompts.com/automations-83e6f930da02.webp",
  "ai-studio": "https://assets.rentprompts.com/ai-studio-3399b6e0d534.webp",
  "agentic-ai": "https://assets.rentprompts.com/agentic-ai-4d196a33d928.webp",
  "prepowl": "https://assets.rentprompts.com/prepowl-image-fe1e3a70aff0.webp",
  "talent": "https://assets.rentprompts.com/talent-186fe0278166.webp",
};
