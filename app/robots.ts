import type { MetadataRoute } from 'next'

export default function robots(): MetadataRoute.Robots {
  const baseUrl = 'https://rentprompts.com';

  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: [
        '/api/',            // Next.js API routes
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