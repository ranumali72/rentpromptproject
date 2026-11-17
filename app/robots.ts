import type { MetadataRoute } from 'next'
import { SITE_URL, buildRobotsRules } from '@/lib/seo/robotsRules'

export default function robots(): MetadataRoute.Robots {
  // Only the production deploy should be crawlable. Any non-prod deploy
  // (beta.*, revamp.*, previews) must disallow everything so staging copies
  // never get indexed and dilute the entity / compete with the canonical site.
  const isProd = process.env.SERVER_ENV === 'prod';

  if (!isProd) {
    return { rules: buildRobotsRules(false) }
  }

  return {
    rules: buildRobotsRules(true),
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  }
}
