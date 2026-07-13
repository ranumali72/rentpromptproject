import type { MetadataRoute } from 'next'

export default function robots(): MetadataRoute.Robots {
  const baseUrl = 'https://rentprompts.com';

  // Only the production deploy should be crawlable. Any non-prod deploy
  // (beta.*, revamp.*, previews) must disallow everything so staging copies
  // never get indexed and dilute the entity / compete with the canonical site.
  const isProd = process.env.SERVER_ENV === 'prod';

  if (!isProd) {
    return {
      rules: { userAgent: '*', disallow: '/' },
    }
  }

  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: [
        '/api/',            // Next.js API routes
        '/catalog',         // Meta ads-only dark landing page (not linked on site)
        '/ingest/',         // PostHog analytics reverse-proxy (see next.config.js)
        '/private',         // Private areas
        '/profile',         // User profile
        '/purchases',       // User purchases
        '/dashboard',       // User dashboards
        '/checkout',        // Checkout process
        '/notifications',   // User notifications
        '/payout',          // Creator payouts
        '/onboarding',      // Onboarding flow
        '/thank-you',       // Post-purchase confirmation pages
        '/payment-success', // Payment confirmation
        '/data',            // Account data export
      ],
    },
    sitemap: `${baseUrl}/sitemap.xml`,
    host: baseUrl,
  }
}