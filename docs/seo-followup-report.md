# RentPrompts SEO follow-up: audit, changes and open items

Branch `fix/SEO_GEO` (frontend only). Builds on `docs/seo-aeo-geo-audit-report.md`.
Nothing here is committed, pushed or deployed. The backend was not changed.

## 1. Baseline (live production, read-only, 2026-10-30)

`BASE=https://rentprompts.com SAMPLE=40 node scripts/seo-smoke-check.mjs` → **22 checks failed, 43 passed**:

| Failing check | Detail |
|---|---|
| Sitemap lists redirecting/utility URLs | `/generate/text|image|video|audio` (307) |
| Soft 404s | 12 invalid-slug URLs return 200 (apps, products, blogs, bounties, courses, workshops, users, models) |
| Utility pages indexable | sign-in, sign-up, forgot-password, checkout, thank-you, payment-success, ai-games/stats: `index, follow`, canonical = homepage |
| Missing server-rendered `<h1>` | `/`, two bounty pages |
| `llms.txt` links redirect | 4 links → 307 |

The live sitemap has 1,093 URLs (485 apps, 192 products, 158 blogs, 142 generate, 44 bounties, 37 marketplace).
These failures are already fixed on this branch by the earlier commit (`0e5513d1`); they remain until it is deployed.

## 2. Changes made in this pass

| # | Change | Before | After | Files |
|---|---|---|---|---|
| 1 | Canonicals built from a fixed origin | 17 listing pages built canonical / og:url from `NEXT_PUBLIC_SERVER_URL` (build-time; `.env` holds `http://localhost:3000`) plus a free-text CMS field | Root-relative path via `cmsCanonicalPath()`, resolved against `metadataBase`; a CMS value pointing at another host is ignored; JSON-LD uses `SITE_URL` | `lib/seo/metadata.ts`, `app/utils/getPageMetadata.ts`, marketplace, blog list, bounties list, community, academy, ai-games (4), generate hub, image/text arena, business, pricing, products |
| 2 | Marketplace category pages | Title/H1 derived from the URL ("Tth", "Entertainmentandcreativity"); any string returned a page; combined `a&b` URLs self-canonical | Real CMS labels; unknown category → `notFound()` + `noindex`; combinations → `noindex, follow` (no canonical); breadcrumb URL encoded like the sitemap | `marketplace/category/[slug]/page.tsx` |
| 3 | Blog RSS feed | None | `/blog/rss.xml` (50 newest approved posts, escaped, real `pubDate`, `lastBuildDate` from newest item, 503 on API failure); `<link rel="alternate">` on posts | `lib/seo/rss.ts`, `blog/rss.xml/route.ts`, `blog/[slug]/page.tsx` |
| 4 | Blog author attribution | `author` was a bare name | `author.url` points to the creator profile (only when a username exists); organization fallback now carries `url` | `BlogPostSchema.tsx`, `blog/[slug]/page.tsx` |
| 5 | Blog heading structure | Author-written `h1` nodes inside the body created a second `<h1>` | `RichText` takes `demoteH1`; blog posts render those as `<h2>` (same styling) | `components/RichText/index.tsx`, blog post page |
| 6 | Blog image alt text | Every body image had `alt="Blog image"` | Uploader's alt text, else empty (decorative) | `components/RichText/index.tsx` |
| 7 | Orphan routes | `/events`, `/space`, `/generate/code`, `/generate/shape`: no links, not in sitemap, no metadata | `noindex, nofollow` layouts | 4 new `layout.tsx` |
| 8 | Tests | | 5 new tests (`tests/seo/rss.test.mjs`): XML escaping, de-dupe, date handling, canonical normalisation, foreign-host rejection | |
| 9 | Crawlable lists | Bounty list, academy course/workshop cards and model grids render only in the browser: live HTML had 0 links to any bounty, course or workshop, and the model pages linked only the same 18 header items | Visually hidden `<nav>` of real `<a href>` links in the server HTML, from the cached `/api/sitemap-data` (approved/published only): all bounties, courses and workshops; on `/generate/models/<type>` that type's models (every type on `/generate/models`). Fetch failure → page renders without the list | `lib/seo/crawlLinks.ts`, `lib/seo/fetchCrawlData.ts`, `components/seo/CrawlableLinks.tsx`, bounties list, academy home, models page |

## 3. Verification

| Check | Result |
|---|---|
| Unit tests (`tests/**/*.test.mjs`) | **637 pass, 0 fail** (10 new across `rss`, `cmsCanonicalPath`, `crawlLinks`) |
| `tsc --noEmit` | 313 errors repo-wide, **0 in any file touched here** (the repo already carries ~300 unrelated errors) |
| Production build + smoke check | see section 5 |
| Rich Results Test / Schema.org validator | **Not run** (external services unavailable) |
| Search Console / GA4 baseline | **Not available**: no access in this session; no figures are estimated |

## 4. Findings NOT fixed (need a decision or are outside this scope)

| Sev | Finding | Why not changed |
|---|---|---|
| High | **Backend leak**: public `GET /api/blogs/getAllBlogs` returns each post's internal `adminReview` moderation text to anonymous callers | Backend change; should be removed from the endpoint's `select`/response |
| Medium | `www.rentprompts.com` returns 404 instead of redirecting to the apex | Infrastructure (Cloudflare) |
| Medium | Trailing-slash duplicates (`/x/` and `/x` both 200) | `skipTrailingSlashRedirect` is required by the PostHog proxy; a Cloudflare rule is safer |
| Medium | `lastmod` uses `updatedAt`, which likely moves on likes/ratings | Needs a backend `contentUpdatedAt` field |
| Low | `/generate/ai-chat/prompt-battle` is linked from the games hub but has no metadata | Needs a product decision on indexing |
| Low | `llms.txt` is hand-maintained; AI-crawler policy (GPTBot, ClaudeBot, PerplexityBot…) is the default `*` rule | Business decision, not a code decision |
| Info | Product `Product.offers` uses INR while guests outside India see USD | Review with the team |

## 5. Local production smoke check

Built with `SERVER_ENV=prod` against the live public API (GET only), served with `next start`.

| Check | Result |
|---|---|
| `next build --webpack` | exit 0; `/blog/rss.xml` and `/marketplace/category/[slug]` present |
| `scripts/seo-smoke-check.mjs`, 60 of 1,094 sitemap pages | **ALL CHECKS PASSED** (65 checks) vs 22 failures on live production |
| `/blog/rss.xml` | 200, 50 items, balanced `<item>` tags, `lastBuildDate` = newest post |
| All 37 category URLs in the live sitemap | 37/37: 200, `index, follow`, self-canonical equal to the sitemap URL; labels are real ("tth" → "Travel and Hospitality") |
| Unknown category (`zz-nope`) | page shows not-found view, `noindex, nofollow` — **HTTP status is still 200** (route streams under `loading.tsx`) |
| Combined category (`technology&Food`) | `noindex, follow`, no canonical |
| 32 sampled blog posts | 0 with more than one `<h1>`; 0 generic "Blog image" alts; 32/32 RSS alternate link; 32/32 BlogPosting `author.url` → `/users/<name>` |
| `/events`, `/space`, `/generate/code`, `/generate/shape` | `noindex, nofollow` |
| Listing pages (blog, marketplace, community, pricing, generate, ai-games, ai-academy, bounties, business, image-arena) | one `https://rentprompts.com/...` canonical each, `index, follow` |

A bug in my first version of the category page (a real category whose value contains `&`, e.g. `business-&-marketing`, was treated as unknown) was caught by this check and fixed before the numbers above were taken.

Crawlable lists (second build, same method): `/bounties` 44 of 44 bounty links; `/ai-academy` 1 of 1 course and 2 of 2 workshops; `/generate/models/image` 59 of 59, `/video` 35 (34 + 1 already in the header), `/audio` 8 (7 + 1), `/text` 36 (35 + 1); `/generate/models` 138 (135 + 3 header links). No model links of the other types beyond the header's. A sample of 16 linked pages all returned 200 with `index, follow`. The smoke check was re-run after this change: **ALL CHECKS PASSED (65)**.

Limits: link text is the humanized slug ("Ai Training Of Prompt Engineering…"), not the record title, because `/api/sitemap-data` carries only slugs. The lists are capped at 300 links each (the sitemap stays the complete list). Bounties link both open and completed ones, matching the sitemap.

Not covered: only a sample of pages was crawled, not all 1,094. The bounty h1 now exists because of the merge resolution, not this change.

## 6. Deployment checklist

1. Resolve/commit the merge, open PRs for both repos (backend has its own unresolved merge).
2. Deploy backend first, then frontend; confirm `SERVER_ENV=prod` on the production frontend.
3. `BASE=https://rentprompts.com SAMPLE=60 node scripts/seo-smoke-check.mjs` → expect 0 failures.
4. Fetch `/blog/rss.xml`, `/sitemap.xml`, `/robots.txt`, `/llms.txt`.
5. Search Console (owner): record a 28-day baseline **before** deploy, resubmit the sitemap, URL-inspect an app, product, blog and category page.
6. Cloudflare: `www` → apex 301.
7. Run the Rich Results Test on one app, product, blog and bounty page.
8. Monitor 4–8 weeks: Pages report (404, "Crawled – not indexed"), impressions/clicks, organic sessions, referrals from AI hostnames (chatgpt.com, perplexity.ai, gemini.google.com, copilot.microsoft.com). Referral data cannot show whether you were cited, only that someone clicked.
