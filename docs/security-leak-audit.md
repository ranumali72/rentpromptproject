# Leak audit: provider keys, user data and files (2026-10-30)

Black-box and source audit of the live API, the website (HTML and JS chunks) and both repositories.
Method: anonymous, read-only GET requests at low concurrency; scanners reported **field paths and
pattern names only**, never a value. No key was tested for validity. Local copies of responses that
held credentials were deleted. Nothing here is deployed.

## Summary

| # | Severity | Finding | Fixed in code? |
|---|---|---|---|
| 1 | **Critical** | Every AI provider key stored on a model is exposed to anonymous visitors | Yes, not deployed |
| 2 | **Critical** | Public WhatsApp endpoint returns the seller's email and a direct download link for paid product files | Yes, not deployed (backend) |
| 3 | High | Creator accounts' private data (email, sessions, login history, balances) in the same response as 1 | Yes, not deployed |
| 4 | High | Built-in `GET /api/bounties` returns bounty owners' balances, purchase history, role, referral code and profile data | Yes, not deployed (backend) |
| 5 | Medium | Old credentials in the **frontend repo's git history** (`.env`, Dockerfile, old provider code) | No (needs rotation / history decision) |
| 6 | Medium | `GET /api/users/find-by-name/:name` returns `genInfo` (gender, profession, interests) | No (may be intentional) |
| 7 | Low | Bounty detail returns an attachment file URL (`data.product_files.url`) | No (product decision) |

## 1. Provider API keys in the public AI-app response (critical)

`GET /api/rapps/getRappSlug/:slug` is anonymous and edge-cached (2 h). It returned the whole `model`
document, including `prodkeys` and `testkeys`. The key fields have `access.read: admin`, but the
endpoint uses the Local API, which skips field access unless `overrideAccess: false`, so that protection
never applied. The app page also passed the same data to a client component, so it was in the page HTML.

Read from all 485 apps in the sitemap (counts only):

| Provider | Apps exposing it | Distinct values (prod / test paths) |
|---|---|---|
| Replicate | 240 | 3 |
| OpenAI | 193 | 2 |
| fal.ai | 86 | 2 |
| Groq | 64 | 2 |
| OpenRouter | 24 | 3 |
| Kie (apikey + imagesKey) | 6 / 4 | 1 + 1 |
| Runway | 1 | 1 |

Production and test paths hold identical values in most cases. In sampled live page HTML, values
matching the real key formats of Replicate, fal.ai, Groq and Runway were found (20, 7, 6 and 1 pages).
All seven providers have populated credential fields; treat every one as exposed.

**Fix written (not deployed):** backend `src/utilities/publicRappPayload.ts` + `getRappsbySlug.ts`
(denylist for the model, allowlist for the creator, applied on build and again on output);
frontend `lib/publicRapp.ts` + `ai-apps/[slug]/page.tsx`. 6 backend and 4 frontend tests.
Verified locally: 21 of 21 sampled app pages had none of the private field names in HTML.

**Systemic cause:** field-level `access` is bypassed by any endpoint that reads with the default Local
API. Other endpoints that select `model: true` (`getAllApps`, `getApprovedApps`,
`getUserApprovedRapps`, `community/getGallery`, `Purchases/deduct-joules`, `RunModel`) were checked:
each maps the model to a few named fields and does not return the document.

**Required:** rotate every provider key listed above (production and test), deploy backend and
frontend, purge the Cloudflare cache for `/api/rapps/getRappSlug/*` and the app pages.

## 2. WhatsApp product endpoint (critical, fixed in code, not deployed)

`GET /api/whatsappProductEndpoints/get/:slug` ("public endpoint for WhatsApp bot integration"):

- Returns `user.email` (the seller's email) for **all 40** sampled products.
- Returns `product_files.url` for all 40: a direct link on the public storage host. An anonymous GET
  of one returned HTTP 200 with a 179 MB zip (headers only were read; the download was aborted).
- **38 of the 40 sampled products are paid.** Anyone can fetch the files without buying.
- The query has no approval-status filter, so it also answers for unapproved products.
- Source: `src/endpoints/whatsappProductEndpoints/getProductData.ts` (`depth: 2`, user mapping at ~line 82,
  file mapping at ~line 70).

**Fix (payload-backend, not deployed):**

- The route now requires the bot's shared secret (`x-internal-secret` = `WHATSAPP_BOT_SECRET`), the same
  contract the wallet endpoints `add-whatsapp-joules` / `add-whatsapp-product-joules` already use.
  Checked in constant time and **fails closed**: with the secret unset, every caller gets 401.
  New helper `src/utilities/whatsappBotAuth.ts`. Authentication runs before any database read.
- Only products with `approvedForSale: approved` are returned; anything else is a 404 (same rule as the website).
- `user.email` is no longer in the response. The 500 response no longer includes `details` (the raw error text).
- The bot still receives `product_files.url` (the response labels it "Deliverable Files", so the bot most
  likely delivers purchases with it). That is now safe only if the bot gives the link to a buyer **after**
  a verified payment; the server cannot enforce that.
- Tests: `tests/unit/whatsappProductData.unit.spec.ts` (8 tests: no/wrong/unset secret never reaches the
  database; approved-only filter; no email; no internal error text). Full backend unit suite: 2,898 pass, 0 fail.
  Type-check: no new errors (158 before and after).

**Before deploying, check with whoever runs the bot:**

1. `WHATSAPP_BOT_SECRET` is set in the backend environment (it must already be, for the wallet endpoints).
2. The bot sends it as `x-internal-secret` on this route too. **Until it does, the bot gets 401 here.**
3. The bot does not rely on unapproved products or on the seller email.

**What this does not undo:** the file links this endpoint already handed out are direct links on a public
`r2.dev` bucket host and **stay valid** until the files are replaced. To actually revoke them, re-upload the
paid files under new names (or move them behind signed URLs / a private bucket) and delete the old objects.
Cloudflare also documents `r2.dev` public URLs as intended for development, not production use; a custom
domain with access rules is the supported setup.

## 3. Creator PII in the app response (high, fixed in code)

Same response as finding 1. The `creator` object carried email, sessions, login history, wallet,
referral and bounty balances, email preferences and profile details; `model.createdBy/updatedBy`
carried admin email addresses. Fixed by the same change (creator allowlist).

## 4. Built-in `GET /api/bounties` (high, fixed in code, not deployed)

Anonymous, 198 KB, with each bounty's owner populated. The first scan flagged 5 fields; reading the key
names of all 93 owners showed **51 fields per owner** reaching any caller, including purchase history
(`purchases`, `rappsPurchases`), `likes`, `followers`/`following`, `role`, `accountStatus`,
`referralCode`, `bountyHuntBalance`, `communityEarnings`, `referralTotalEarned`, `totalLoginCount`,
`genInfo`, free-generation counters, `over18`, `domain`, `userType` and old usernames. Only `email`,
`coinBalance`, wallet and session fields were hidden.

Cause: the users collection hid `email` with an `afterRead` hook that ran **only if `email` was still on
the document**, and a few fields had `read` access; every other field had only create/update rules, so
population by any built-in REST route returned it. The website itself never reads these through built-in REST:
its own `/api/bounties` calls use `depth=0`, blog comments read only `id`, `user_name` and `profileImage`,
and the `email` reads are admin dashboards.

**Fix (payload-backend, not deployed):** the `afterRead` hook in `src/collections/Users.ts` is now an
allowlist (`src/utilities/publicUserFields.ts`): unless the reader is the user themself or an admin (or is
logging in), a user document is reduced to `id, user_name, profileImage, profileImageUrl, coverImage,
createdAt, updatedAt, collection`. A field added to the schema later is private by default.

- Applies only when access control is on. Server code using the Local API (which overrides access) and
  custom endpoints that choose their own response fields (`/api/users/meapi`, `find-by-name`, profile page)
  are unaffected; the only existing `overrideAccess: false` read is the user's own coin balance.
- Tests: `tests/unit/publicUserFields.unit.spec.ts` (10 tests run the real hook from the real collection:
  anonymous and other users get the public fields only; the owner, admins, login and access-overriding reads
  see everything; works when `email` is absent; guards against balance/contact-like names on the public list).
  Full backend unit suite: 2,908 pass, 0 fail. Type-check: no new errors (158 before and after).
- Checked on live data: the real hook applied to all 93 owner objects the public endpoint returns today
  takes them from 51 fields to 7, with nothing outside the public list left; the owner still gets all 46 of theirs.

**Behaviour change to be aware of:** a non-owner reading another user through built-in REST (or populated
into another record) no longer sees fields such as `isVerified`, `socialMediaLinks` or `role`. Nothing in the
frontend does this today; anything outside these repos that does (an admin script, another service calling
built-in REST as a normal user) would need an admin token or a custom endpoint.

Not covered: GraphQL (not exposed). Integration tests (they need the real MongoDB cluster) were not run;
the existing ones that touch the users collection exercise field access with the Users hooks removed.

## 5. Credentials in the frontend repo's git history (medium)

Current tracked files in both repos are clean (the few hits are test fixtures and comments; the
backend history is also clean: `firebaseAdmin.ts` only handles the PEM header, no key body).
The frontend history, however, added credential-looking, non-placeholder strings in:

| File | Pattern | Commits |
|---|---|---|
| `.env` | OpenAI-style key; MongoDB URI with credentials | eec2ffcf, b3f0cf89, 2c6bccd7; 3a6a10fe, b4db7156, dd6230df |
| `.env.old` | OpenAI-style key | eec2ffcf, b3f0cf89 |
| `.env.production` | OpenAI-style key | 7c5bcb61 |
| `Dockerfile` | OpenAI-style key; MongoDB URI with credentials | 48c4603a, 2a567ad7, 5fb77cae |
| `payload/utilities/openaiModel.ts`, `groqModel.ts`, `payload/collections/Models/providers/Groq/client.ts` | OpenAI / Groq-style keys | 862c8370, 1c55f5de, c2c1222f |

Not tested for validity. If the repository is private and those keys were already rotated, the risk
is low; otherwise rotate and consider rewriting history.

## 6–7. Lower-severity items

- `find-by-name` (a custom endpoint, so unaffected by the fix in section 4) returns `genInfo.gender/profession/interests`. Fine if the public profile shows them.
- `getBountyData` returns an attachment URL on the public bucket host in `data.product_files`.
  Confirm bounty attachments are meant to be public.

## Checked and OK

- GraphQL: `/api/graphql` returns 404 (not exposed).
- Built-in REST for 93 collections: 185 × 403, 68 × 401 anonymously; only 11 collections answer, and
  only `bounties` returned flagged fields. `models`, `users`, `rapps`, `orders` etc. are not readable anonymously.
- 500 responses (9) contain no stack traces, file paths or database internals.
- Paid prompts (`rapps/getPrompt/:id`) require creator / admin / purchase / paid order.
- Product, blog, model and bounty detail endpoints: none of the private field names.
- JS chunks (81 scanned): only a Razorpay **key id** (public by design). `NEXT_PUBLIC_RAZORPAY_KEY`,
  `NEXT_PUBLIC_PUSHER_KEY`, `NEXT_PUBLIC_POSTHOG_KEY` are publishable-key names.
- `.env` files are git-ignored in both repos; only `.env.example` is tracked (placeholders).

## Not covered

- **Logged-in endpoints** (my apps, private apps, wallet, orders, admin): no credentials were used, so
  access-control mistakes there (one user reading another's data) are untested.
- POST/PATCH/DELETE endpoints, and GET routes with two or more path parameters.
- Whether any exposed key is still valid, or whether anyone has used it. Check provider usage dashboards
  for unfamiliar activity.
- The storage bucket's own configuration and the files already linked.
