// Pure robots.txt rule builder. Keep this file free of runtime imports and of the
// `@/` alias so node:test can load it directly (tests/seo/robotsRules.test.mjs).

export const SITE_URL = "https://rentprompts.com";

export const DISALLOWED_PATHS = [
  "/api/", // Next.js API routes
  "/catalog", // Meta ads-only dark landing page (not linked on site)
  "/ingest/", // PostHog analytics reverse-proxy (see next.config.js)
  "/private", // Private areas
  "/profile", // User profile
  "/purchases", // User purchases
  "/dashboard", // User dashboards
  "/checkout", // Checkout process
  "/notifications", // User notifications
  "/payout", // Creator payouts
  "/onboarding", // Onboarding flow
  "/thank-you", // Post-purchase confirmation pages
  "/payment-success", // Payment confirmation
  "/data", // Account data export
];

/**
 * Crawlers that fetch pages to ANSWER a user's question (search indexes for AI
 * assistants, and fetches made on behalf of a user in a chat). Listing them
 * states the policy outright instead of relying on the `*` default.
 *
 * Deliberately NOT here: model-training crawlers (GPTBot, ClaudeBot,
 * Google-Extended, CCBot ...). Whether to allow training use is a business
 * decision; they stay on the `*` default until someone makes it.
 *
 * A crawler that matches a named group ignores the `*` group entirely, so each
 * group below must repeat the full disallow list.
 */
export const ANSWER_ENGINE_BOTS = [
  "OAI-SearchBot", // ChatGPT search index
  "ChatGPT-User", // fetches made for a ChatGPT user
  "PerplexityBot", // Perplexity search index
  "Perplexity-User", // fetches made for a Perplexity user
  "Claude-SearchBot", // Claude search index
  "Claude-User", // fetches made for a Claude user
];

export interface RobotsRule {
  userAgent: string | string[];
  allow?: string;
  disallow?: string | string[];
}

/** Only the production deploy is crawlable; every other deploy disallows all. */
export function buildRobotsRules(isProd: boolean): RobotsRule[] {
  if (!isProd) return [{ userAgent: "*", disallow: "/" }];

  return [
    { userAgent: "*", allow: "/", disallow: DISALLOWED_PATHS },
    { userAgent: ANSWER_ENGINE_BOTS, allow: "/", disallow: DISALLOWED_PATHS },
  ];
}
