# RentPrompts SEO / AEO / GEO audit and implementation report

Date: 2026-10-24 · Branch: `fix/SEO_GEO` (frontend), `fix/prod-bug-bounty-2` (backend)
Nothing in this report has been committed, pushed or deployed.

## 1. Executive summary

The site already had a lot of SEO groundwork (robots, a CMS-driven sitemap, JSON-LD on most
content types, `llms.txt`). The audit found a small number of structural defects that
undermined it, all fixed in code and verified locally against the real production API:

| # | Defect (confirmed on production) | Status |
|---|---|---|
| 1 | Every dynamic detail route returned **HTTP 200** for a nonexistent slug (soft 404), including for Googlebot | Fixed: real 404 |
| 2 | Root layout set `canonical="/"`, inherited by every page without its own canonical (creator profiles, `/apidocs`, `/generate/ai-chat`, `/generate/models/*`, auth pages ...) | Fixed |
| 3 | Auth, checkout, thank-you, game-result and other utility pages had no `noindex` | Fixed |
| 4 | Sitemap listed 4 URLs that 307-redirect (`/generate/text\|image\|video\|audio`); `llms.txt` linked them too | Fixed |
| 5 | Sitemap `lastmod` was fabricated (fixed 2025 date for static pages, "now" fallback, and model `updatedAt` that changes on every generation) | Fixed |
| 6 | Blog JSON-LD: description was the full raw HTML body; `datePublished` fell back to today's date; `dateModified` was a copy of `datePublished` | Fixed |
| 7 | `og:url` contained `//` on course/workshop/model pages; env-var-dependent origins on blog/product | Fixed |
| 8 | Home page had no `<h1>` in server HTML; bounty pages used `div role=heading` | Fixed |
| 9 | API origin (`payload.rentprompts.com`) sent no `X-Robots-Tag` | Fixed (backend) |

Not fixable in code, needs an authorised person (section 13): `www.rentprompts.com` returns 404 instead of
redirecting to the apex domain; no Search Console / Analytics access was available, so **no baseline
metrics were collected**.

## 2. Initial audit: current implementation

* Frontend `rent-prompts-app`: Next.js 16.3.6 App Router (webpack), React 19.3, pnpm. Metadata via the
  Metadata API; `metadataBase` = `https://rentprompts.com` when `SERVER_ENV=prod`, noindex everywhere else.
* Backend `payload-backend`: Payload CMS 3.90 on Next 16; public data via custom endpoints. Production API
  host is `payload.rentprompts.com` (the older `SITEMAP_FIX_NOTES.md` still says `api.rentprompts.com`,
  which does not resolve from the audit machine; that note is stale).
* Sitemap: `app/sitemap.ts` fetches one dedicated backend endpoint, `GET /api/sitemap-data`
  (`src/endpoints/seo/getSitemapData.ts`), which returns only approved/published records.
* Robots: `app/robots.ts`, prod-only allow with a disallow list; disallow-all elsewhere.
* Structured data: Organization + WebSite (root layout); SoftwareApplication, Product, BlogPosting, Course,
  JobPosting, BreadcrumbList, ItemList, OfferCatalog, Service on content pages. All serialised through
  `jsonLdHtml()` (escapes `<`); no raw `JSON.stringify` in any script tag.
* Analytics (code-side): GA4/GTM/Clarity (consent-gated, prod only), Meta Pixel, PostHog (proxied via
  `/ingest`). A Search Console verification meta tag is present in the root layout. No Search Console or
  Analytics API integration exists.
* Content visibility: private apps live in a separate `privateRapps` collection and are never returned to
  anonymous callers; unapproved blogs/products/courses/bounties return 404/403 to non-owners (verified by
  reading the endpoints and by live probes).

## 3. Findings (initial audit) and severity

| Sev | Finding | Evidence | Fix |
|---|---|---|---|
| Critical | Soft 404 on all detail routes | `curl` on production: `/ai-apps/nope`, `/blog/nope`, `/product/nope`, `/bounties/nope`, `/ai-academy/course/nope`, `/generate/image/nope`, `/users/nope`, `/marketplace/category/nope` → 200 (also as Googlebot). Cause: every route has `loading.tsx`, so the response streams before the page's `notFound()`; Next docs (`loading.md` "Status Codes") confirm status can't change after that. Pages also carried both `noindex` and `index, follow`. | Segment layouts call `assertRecordExists()` before the Suspense boundary |
| High | Global `canonical="/"` inherited | `app/layout.tsx`; Next docs on shallow metadata merge; production `/generate/ai-chat` canonical = homepage | Removed; self-canonicals added |
| High | Utility pages indexable | no robots metadata on sign-in/up, forgot/reset password, verify-email, ai-games result/stats/play, userjourney; checkout/thank-you etc. were only robots.txt-blocked (crawler can't read a noindex) | `noindex` layouts |
| High | Sitemap/llms.txt list redirecting URLs | `/generate/text` etc. → 307 | Listed final `/generate/models/<type>` |
| High | Creator profiles had no metadata | `users/[slug]` | `generateMetadata` from the real profile |
| High | `/generate/models/*` all shared one title and canonical `/` | `[[...filter]]/page.tsx` | per-filter metadata, 404 for unknown filters |
| Medium | Fabricated `lastmod` | `app/sitemap.ts` (`STABLE = 2025-01-01`, `new Date()` fallback); backend `$inc` on `usageCount` bumps model `updatedAt` | omit unless real |
| Medium | Blog schema fabricated/incorrect fields | `BlogPostSchema` usage | fixed |
| Medium | `og:url` `//` and env-based origins | `metadataforslug.ts`, blog, product | fixed |
| Medium | `test-course` indexable, canonical pointing at a different page | `test-course/[slug]` | `noindex` |
| Medium | Business pages indexable on staging | `getPageMetadata` hard-coded `index: true` | gated on `SERVER_ENV` |
| Medium | 404 pages carried `index, follow` + homepage title | live HTML | `not-found.tsx` metadata |
| Medium | Backend origin had no `X-Robots-Tag`; `/` and `/admin` HTML pages are public | backend `next.config.mjs` | header added |
| Medium | Trailing-slash duplicates (`/marketplace/` and `/marketplace` both 200) | `skipTrailingSlashRedirect: true` (needed for PostHog) | **not changed** (see 12) |
| Low | `www` host 404s | `curl https://www.rentprompts.com/` → 404 | infra action |

## 4. Files created or modified

Frontend (`rent-prompts-app`), 19 modified, 33 created (plus this report):

* Modified: `app/layout.tsx`, `app/not-found.tsx`, `app/sitemap.ts`, `app/llms.txt/route.ts`,
  `app/dashboard/layout.tsx`, `app/(home)/page.tsx`, `app/utils/metadataforslug.ts`,
  `app/utils/getPageMetadata.ts`, `lib/utils.ts`, `components/seo/BlogPostSchema.tsx`, and the pages for
  blog/[slug], product/[slug], bounties/[slug], users/[slug], ai-academy course/[slug], workshop/[slug],
  test-course/[slug], delete-account, generate/models/[[...filter]].
* Created: `lib/seo/metadata.ts`, `lib/seo/sitemapEntries.ts`, `lib/seo/assertRecordExists.ts`;
  `tests/seo/metadata.test.mjs`, `tests/seo/sitemapEntries.test.mjs`; 11 slug-guard `layout.tsx` files
  (ai-apps, product, blog, bounties, course, workshop, users, generate image/video/audio/text);
  15 `noindex` layouts (auth group, checkout, thank-you, onboarding, payment-success, profile group,
  purchases, payout, notifications, userjourney, 5 ai-games sub-routes); 2 metadata layouts
  (`apidocs`, `generate/ai-chat`).

Backend (`payload-backend`): `next.config.mjs` (+4 lines: `X-Robots-Tag: noindex, nofollow`).

## 5. Changes and reasoning

* **Real 404s.** `lib/seo/assertRecordExists.ts` runs the same public lookup the page uses, from a segment
  `layout.tsx`, which renders above the `loading.tsx` Suspense boundary, so the status is set before
  streaming. Only anonymous visitors are checked (owners/admins may view their own unapproved records;
  crawlers are never signed in). A timeout or backend error never produces a 404. Cost: one extra,
  backend-cached GET per anonymous detail-page view, and the loading skeleton waits for it (4 s cap).
* **Canonicals.** Removed the root default; every indexable page now declares a self-canonical, using
  relative paths resolved against `metadataBase` where new code was written.
* **Detail metadata** moved into a pure, tested builder (`buildDetailMetadata`): no record → noindex and no
  canonical; consistent `og:type`, Twitter card, image alt, no `//`.
* **Sitemap** built by a pure function; `lastmod` only from real record dates; none for models or static
  pages; slugs de-duplicated and encoded.
* **Utility/private pages** get `noindex`. robots.txt `Disallow` for the transactional paths was **kept**
  (existing restriction, not removed). Trade-off: a crawler blocked by robots.txt can't read the tag, so the
  tag is a backstop if the rule is relaxed.

## 6. Routes and page types covered

Home, marketplace, pricing, community, business, apidocs, generate hub / models / ai-chat / model detail
(image, video, audio, text), AI app detail, product detail, blog list/detail, bounty list/detail, academy
course and workshop detail, creator profiles, legal/delete-account, auth/checkout/thank-you/dashboard
(noindex), sitemap, robots, llms.txt, 404 handling.

## 7-8. Tests and build/lint/type-check

| Check | Command | Result |
|---|---|---|
| Unit tests | `node --test "tests/**/*.test.mjs"` (the `test:unit` script) | **420 pass, 0 fail** (398 existing + 22 new: 9 sitemap, 13 metadata) |
| Type-check | `npx tsc --noEmit` (no script exists) | **No new errors.** 298 errors outside `payload/` and `server/` both before and after (311 total before); identical set, one message reordered |
| Lint | `eslint` on every modified and new `.ts`/`.tsx` file | All new files clean. Modified files: 0 errors except the 3 academy pages (20 / 8 / 7), the same counts as `HEAD` (`react-hooks/error-boundaries`, JSX inside `try`) |
| Production build | `SERVER_ENV=prod ... next build --webpack` | **Exit 0**, 113 static pages generated. Note: `next build` has type validation turned off in this repo ("Skipping validation of types"), and the `build:rag` step of `npm run build` was **not** run (it builds a vector index unrelated to SEO) |
| Backend | `node --check next.config.mjs` | Syntax OK. The backend was **not** built or booted, and no backend test exists for this header |

No backend sitemap test was added: `getSitemapData` was not changed. The sitemap logic that changed lives in the
frontend and is covered by `tests/seo/sitemapEntries.test.mjs`. The soft-404 guard and the rendered-HTML checks
were verified end to end (section 10) rather than with an automated test, because they need a running server and
the production API. There is no automated regression test for them.

## 9. Schema validation

* Every JSON-LD block on 14 representative pages (app, product, blog, bounty, course, workshop, image model,
  text model, home, marketplace, pricing, business, blog list, bounty list) was extracted from the rendered
  HTML and parsed as JSON: all valid, types as expected (see `Organization, WebSite` + page type).
* **Not done:** Google Rich Results Test and Schema.org Validator (external, not available here).
  Manual validation recommended for: `JobPosting` on bounties (eligibility/policy risk for credit-paid
  bounties is the main question), `Product` (see below), the ebook `FAQPage`.
* `Product.offers` uses `priceCurrency: INR`. Prices are stored in credits with 1 credit = 1 INR
  (`lib/utils.ts`), so INR is defensible, but guests outside India are shown USD; left unchanged, review it.
* The ebook `FAQPage` text is visible on the page and matches, so it is truthful; Google restricts FAQ rich
  results to a narrow set of sites, so don't expect a rich result from it.

## 10. Sitemap and robots validation

Local run (`SERVER_ENV=prod`, real production API): `200 application/xml`, well-formed `<urlset>`, **1,083**
unique `https://rentprompts.com/...` URLs (production serves 1,082), none >2,048 chars, no redirecting or
utility URLs, **132 model URLs with no `lastmod`**, no future dates. 874 of 1,083 entries have `lastmod`,
all from record `updatedAt`.

Production crawl of 90 evenly sampled sitemap URLs (current deployed code, i.e. the "before" state): 90/90
returned 200, no `noindex`, no duplicate titles; 1 canonical mismatch (`/generate/ai-chat` → homepage), now fixed.
That is a sample, not a full crawl.

robots.txt: unchanged and correct; allows `/`, disallows `/api/`, `/catalog`, `/ingest/`, `/private`,
`/profile`, `/purchases`, `/dashboard`, `/checkout`, `/notifications`, `/payout`, `/onboarding`,
`/thank-you`, `/payment-success`, `/data`; sitemap and host declared.

Local rendered-HTML checks (production mode, real API): 22 URLs → exactly one canonical each, absolute
`https://rentprompts.com`, single `index, follow` (no conflicting tags); utility pages `noindex, nofollow`
with no canonical; 11 invalid-slug URLs → **404 for both browser and Googlebot UAs** (production: 200);
unknown `/generate/models/<x>` → 404.

### Re-runnable smoke check

`scripts/seo-smoke-check.mjs` (read-only, GET requests only) bundles these checks: sitemap validity,
canonical/robots/title/description/h1/JSON-LD on sampled sitemap pages, real 404s for invalid slugs,
`noindex` on utility pages, robots.txt, `llms.txt` links, and that Googlebot, GPTBot, ClaudeBot and PerplexityBot
user agents receive the same page as a browser. Run it with
`BASE=<url> SAMPLE=60 node scripts/seo-smoke-check.mjs` (target must run with `SERVER_ENV=prod`); exit code 1 on any failure.

| Target | Result |
|---|---|
| Local production build of this branch (real production API) | **All checks passed** (60 of 1,083 pages, 27 `llms.txt` links, 5 user agents) |
| Live `rentprompts.com` (old code), 30-page sample | **22 checks failed**: redirecting URLs in sitemap and `llms.txt`, 12 soft 404s, 7 utility pages indexable with a homepage canonical, 2 pages with no h1 |

That second row is the "before"; re-run it against production after deploy to confirm the same 22 now pass.

## 11. Before / after metrics

**Not available.** No Search Console or Analytics access or connector in this session; no data was
collected or estimated. See the checklist in section 13.

## 12. Outstanding issues and access dependencies

* No GSC/GA4 access: impressions, clicks, CTR, position, index coverage, organic sessions and AI referrals
  were not measured. GA4 is consent-gated, so declining visitors aren't measured; AI-referral attribution
  would rely on referrer hostnames (chatgpt.com, perplexity.ai, gemini.google.com, copilot.microsoft.com,
  claude.ai) in GA4/PostHog; not verified.
* `www.rentprompts.com` → 404 (infra). `http://` → `https://` works, but keeps a trailing slash.
* Trailing-slash duplicates (`/x/` and `/x` both 200): mitigated by self-canonicals; a Cloudflare rule is
  safer than changing `skipTrailingSlashRedirect` (needed for PostHog).
* **Content not in server HTML** (client-only islands): marketplace grid, bounty list, academy course/workshop
  lists, `/generate/models` model list, similar-products reel. Crawlable-link shims exist for marketplace
  and blog; not for bounties, academy or models. Not changed: needs a design/data-fetching change.
* Marketplace category slugs: any string returns 200 (multi-category `a&b` URLs are legitimate), so the
  URL space is unbounded. Needs a category lookup to 404 unknown values.
* `/events`, `/space`, `/generate/code`, `/generate/shape`: unlinked, no sitemap entry, purpose unclear;
  no longer inherit the homepage canonical but have no title. Decide whether to noindex or retire.
* Backend: `updatedAt` for apps, products, blogs, courses, workshops and bounties likely moves on likes,
  ratings, enrollments (suspected, not verified); a dedicated `contentUpdatedAt` would make `lastmod`
  trustworthy. Closed/expired bounties and completed workshops are not in the sitemap (product decision).
  `/users/[slug]` profiles are indexable but not in the sitemap (needs a rule for which are public).
  `X-Robots-Tag: noindex` on the API origin also applies to any media served from it; confirm no
  indexable image URLs live there. Backend SEO plugin lists `GlobalSeo` but the slug is `global-seo`.
* Duplicate `<h1>` on blog posts (author-written h1s), workshop and model pages (sr-only + visible): not changed.
* Pre-existing, not touched: 298 type errors outside `payload/`/`server/`, lint errors (e.g.
  `react-hooks/error-boundaries` in the academy pages), and `SITEMAP_FIX_NOTES.md` is stale.
* `NEXT_PUBLIC_SERVER_URL` is still used to build canonicals in about 12 older pages; production output is
  correct today, but it is a build-time value and fragile (the `.env` has a localhost value).
* AEO/GEO content: no large content rewrite was made. CMS has no FAQ/requirements/limitations fields for
  apps, prompts or blogs (workshops do), so adding "limitations" text would require inventing facts.
  `llms.txt` exists, is static and accurate after the link fix. AI-crawler policy (GPTBot, ClaudeBot,
  PerplexityBot ...) is currently the default `*` rule; no per-bot rules were added because that is a
  business decision.

## 13. Manual deployment and Search Console actions

1. Review the diff, commit (nothing is committed), open PRs for both repos.
2. Deploy backend first (header only), then frontend; confirm `SERVER_ENV=prod` on the production frontend.
3. Beta check: `curl -I` a nonexistent slug on each route type → 404; spot-check canonical/robots tags.
4. Production: fetch `/sitemap.xml` (expect ~1,083 URLs, no `/generate/text|image|video|audio`).
5. Search Console (owner): confirm the property, resubmit the sitemap, use URL Inspection on a few pages,
   record a 28-day baseline (Performance and Pages reports) **before** deploy for before/after comparison.
6. Cloudflare: redirect `www` → apex (301); optionally a trailing-slash normalisation rule that excludes `/ingest`.
7. Run the Rich Results Test on one app, product, blog and bounty page.
8. Monitor for 4 to 8 weeks: Pages report (404 and "Crawled, not indexed"), crawl stats, impressions/clicks,
   organic sessions, referrals from AI hostnames.

## 14. Recommended next steps

1. Server-render the bounty, academy and model lists (or add crawlable-link shims).
2. Add `contentUpdatedAt` in the backend and use it for `lastmod`.
3. Replace remaining `NEXT_PUBLIC_SERVER_URL` canonicals with relative paths.
4. Decide the public/indexable policy for creator profiles and past bounties/workshops.
5. Add FAQ/requirements/limitations fields to apps and prompts, then render them.
