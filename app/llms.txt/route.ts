/**
 * /llms.txt — the llmstxt.org discovery file for AI agents and answer engines.
 *
 * Served as a route handler rather than a file in /public so it stays next to
 * robots.ts / sitemap.ts (the other three machine-readable entry points) and can
 * carry explicit content-type and CDN cache headers.
 *
 * Deliberately static: this is a curated map of the site's stable sections, not a
 * dump of every URL — /sitemap.xml already enumerates every detail page (~1,100
 * URLs at the time of writing), and pulling live data here would add a failure
 * mode to a file whose whole value is being reliably available.
 */

const BASE_URL = "https://rentprompts.com";

const LLMS_TXT = `# RentPrompts

> RentPrompts is a generative AI marketplace where you can run ready-made AI apps
> in the browser, buy and sell prompts and digital assets, take AI courses, and
> earn by completing AI bounties. Apps run on credits, and there is nothing to
> install and no third-party API key to supply.

Every AI app page documents what the app does, which model it runs on, the inputs
it needs, and its exact cost per run in credits. Products are prompts, prompt
packs and digital assets sold by their creators.

## Core

- [Home](${BASE_URL}/): What RentPrompts is and what you can do with it.
- [Marketplace](${BASE_URL}/marketplace): Browse every approved AI app, prompt and digital asset.
- [Generate](${BASE_URL}/generate): Run text, image, video and audio models directly.
- [Pricing](${BASE_URL}/pricing): How credits work and what they cost.
- [About](${BASE_URL}/aboutus): Who builds and runs RentPrompts.
- [Contact](${BASE_URL}/contact-us): How to reach the team.

## Generate

- [Text generation](${BASE_URL}/generate/models/text): Run text models on your own prompts.
- [Image generation](${BASE_URL}/generate/models/image): Run image models on your own prompts.
- [Video generation](${BASE_URL}/generate/models/video): Run video models on your own prompts.
- [Audio generation](${BASE_URL}/generate/models/audio): Run audio and music models.
- [AI chat](${BASE_URL}/generate/ai-chat): Chat across multiple hosted models.
- [Image arena](${BASE_URL}/generate/image-arena): Compare image models side by side.
- [Text arena](${BASE_URL}/generate/text-arena): Compare text models side by side.

## Learn and earn

- [AI Academy](${BASE_URL}/ai-academy): Courses and workshops on building with generative AI.
- [Bounties](${BASE_URL}/bounties): Paid briefs posted by companies for AI creators.
- [Community](${BASE_URL}/community): Creator showcases and shared work.
- [AI Games](${BASE_URL}/ai-games): Prompting challenges, including a daily challenge.
- [Blog](${BASE_URL}/blog): Guides and articles on prompting and applied AI.

## For business

- [Business](${BASE_URL}/business): AI products and services for teams.
- [Products](${BASE_URL}/business/products): Packaged AI products.
- [Services](${BASE_URL}/business/services): Custom AI build and consulting services.
- [API docs](${BASE_URL}/apidocs): Running RentPrompts apps programmatically.

## Optional

- [Sitemap](${BASE_URL}/sitemap.xml): Every indexable URL on the site.
- [Terms and conditions](${BASE_URL}/termsandconditions)
- [Privacy policy](${BASE_URL}/privacypolicy)
- [Refund policy](${BASE_URL}/refundpolicy)
- [Bounty terms](${BASE_URL}/bountytandc)
`;

// No request-derived input, so this can be fully static and CDN-cached.
export const dynamic = "force-static";

export function GET() {
  return new Response(LLMS_TXT, {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control":
        "public, max-age=0, s-maxage=86400, stale-while-revalidate=604800",
    },
  });
}
