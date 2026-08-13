import { NextResponse } from "next/server";

// ⚠️ DARK / ADS-ONLY ROUTE — do not link this from anywhere on the site.
// Destination for Meta/Facebook ad clicks only. Deliberately bypasses
// app/layout.tsx (no <MetaPixel>, no LayoutWrapper chrome) by living in a
// route.ts Route Handler instead of a page.tsx, so it can render the exact
// standalone HTML below with nothing else injected. Kept out of the sitemap
// and disallowed in robots.ts; noindex is also set here directly (header +
// meta tag) since layout.tsx's metadata never reaches a Route Handler.
// Hourly-cached so prices can refresh from the live records — see withLivePrices().
export const revalidate = 3600;

// content id = the permanent Payload product.id, which is also set as this
// item's Content ID (retailer_id) in the Meta Commerce Manager catalogue —
// same contract used by metaViewContent() in ProductDetailsClient.tsx. Firing
// ViewContent with these ids on click feeds the same catalogue match rate and
// DPA retargeting. value = product.price (INR), same field the detail page uses.
type CatalogItem = {
  img: string;
  href: string;
  title: string;
  id: string;
  value: number;
};

// ─── Edit this list: add / remove items here ───────────────
const items: CatalogItem[] = [
  { img: "https://assets.rentprompts.com/39d1aa93-71cf-4014-bba7-8decd4d1b884-0cb52810b0bc.webp", href: "https://rentprompts.com/product/create-ai-influencers-grow-traffic-monetize-the-audience", title: "Create AI Influencers – Grow Traffic & Monetize Your Audience", id: "6a42734276bfb9d79c9ee7a8", value: 249 },
  { img: "https://assets.rentprompts.com/5e17801f-8218-4f26-8b9b-5ab26ab07a9c-64fb372d500d.webp", href: "https://rentprompts.com/product/automate-content-and-ads-with-ai", title: "Automate Content & Ads with AI", id: "6a42006076bfb9d79c9baced", value: 799 },
  { img: "https://assets.rentprompts.com/40f793e8-3b8d-444b-9602-0514f1df760c-3fb40bab55d0.webp", href: "https://rentprompts.com/product/ai-first-agency-system", title: "AI First Agency System", id: "6a3f978b4f77da196ac16233", value: 499 },
  { img: "https://assets.rentprompts.com/e82e4c40-30c6-43b3-a4d9-a71d35ca4335-5df9f990c48e.webp", href: "https://rentprompts.com/product/mega-usa-database-business-leads", title: "Mega USA Business Leads Database", id: "6a42116d76bfb9d79c9d3bc0", value: 149 },
  { img: "https://assets.rentprompts.com/ChatGPT%20Image%20Jun%2030,%202026,%2005_05_20%20PM-437da6455575.webp", href: "https://rentprompts.com/product/the-lawyers-guide-to-claude-22-ai-legal-practice-skills-and-prompt-pack-for-attorneys", title: "Lawyer's Guide to Claude AI", id: "6a43aab8b549ac9e60804216", value: 199 },
  { img: "https://assets.rentprompts.com/7ed1d630-42f0-4c6b-96cc-2ff2bc09034d-838e719072b1.webp", href: "https://rentprompts.com/product/seedance-20-prompt-guide-4k-ai-video-prompts-pdf-cinematic-video-templates-vfx-pov-ugc-commercial-prompts-digital-download", title: "Seedance 2.0 – 4K AI Video Prompt Guide", id: "6a40c9914f77da196ac3857a", value: 560 },
  { img: "https://assets.rentprompts.com/d5ccbcfa-0853-42ed-8d5f-3e6a2c1e1e70-23d284fb55d0.webp", href: "https://rentprompts.com/product/the-complete-palm-reading-master-guide-beginner-to-expert-certification-and-reference-encyclopedia", title: "Complete Palm Reading Master Guide", id: "6a3e731f4f77da196abdba10", value: 149 },
  { img: "https://assets.rentprompts.com/file_00000000cfbc71f5a470f5a05da8ee49-43f0d099f173.webp", href: "https://rentprompts.com/product/ssc-board-10th-s1-notes", title: "SSC Board 10th S1 Notes", id: "6a12b9eade7bf7f194ad15be", value: 500 },
  { img: "https://assets.rentprompts.com/6591bf5f-a4c4-49ad-8a35-9b5523d64fea-478fe497cb0d.webp", href: "https://rentprompts.com/product/3600-ai-talking-object-reels-bundle-faceless-viral-videos", title: "3,600 AI Talking Object Reels Bundle", id: "6a3ed0404f77da196abf5d2d", value: 159 },
  { img: "https://assets.rentprompts.com/586343d9-0300-4c6a-afca-399bca798768-1dc96c39400c.webp", href: "https://rentprompts.com/product/ai-marketing-agent-skill-pack-for-claude-codex-ads", title: "AI Marketing Agent Skill Pack", id: "6a40dab84f77da196ac3ab59", value: 399 },
  { img: "https://assets.rentprompts.com/7be2b908-e9a7-4df5-9874-07d1d107f0c4-0b7aafb52c64.webp", href: "https://rentprompts.com/product/1700-ai-object-drama-reels-bundle", title: "1,700 AI Object Drama Reels Bundle", id: "6a3ed7a34f77da196abf94e8", value: 155 },
  { img: "https://assets.rentprompts.com/7170d170-cbcd-4060-95a1-84d68ea306a3-6bc7bf620e8c.webp", href: "https://rentprompts.com/product/small-business-prompts-or-claude-ai-chatgpt-prompt-pack-or-content-creation-social-media-email-seo", title: "Small Business AI Prompt Pack", id: "6a40fcd84f77da196ac4184f", value: 198 },
  { img: "https://assets.rentprompts.com/6ffc3e79-844d-4697-97a8-5a80afa976bf-2c98c5028e1b.webp", href: "https://rentprompts.com/product/the-ultimate-ai-bundle-chatgpt", title: "Ultimate AI Bundle – ChatGPT", id: "6a410ab04f77da196ac4377a", value: 210 },
  { img: "https://assets.rentprompts.com/6273864385646235929-7fdc0a3ecc47.webp", href: "https://rentprompts.com/product/250000-faceless-mega-reels-bundle", title: "250,000 Faceless Mega Reels Bundle", id: "6a3f8bdd4f77da196ac1555d", value: 220 },
];
// ───────────────────────────────────────────────────────────

// Same pixel id source as components/MetaPixel.tsx — must match the backend's
// META_PIXEL_ID env or Pixel↔CAPI dedup breaks.
const PIXEL_ID = process.env.NEXT_PUBLIC_META_PIXEL_ID || "1579238653222915";
const isProd = process.env.SERVER_ENV === "prod";
// Meta-only local-testing escape hatch — see app/layout.tsx for the same flag.
// Only the pixel below reads this; GA4/Clarity/PostHog on this page stay isProd-only.
const isMetaEnabled = isProd || process.env.META_TRACKING_ENABLED === "true";

function buildHtml(list: CatalogItem[]): string {
  const itemsJson = JSON.stringify(list);

  // Preload first 4 images to make landing page open extremely fast (LCP optimization)
  const preloadTags = list.slice(0, 4).map(it => 
    `<link rel="preload" as="image" href="${it.img}">`
  ).join('\n');

  const pixelHead = isMetaEnabled
    ? `
    <script>
      !function(f,b,e,v,n,t,s)
      {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
      n.callMethod.apply(n,arguments):n.queue.push(arguments)};
      if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
      n.queue=[];t=b.createElement(e);t.async=!0;
      t.src=v;s=b.getElementsByTagName(e)[0];
      s.parentNode.insertBefore(t,s)}(window, document,'script',
      'https://connect.facebook.net/en_US/fbevents.js');
      fbq('init', '${PIXEL_ID}');
      fbq('track', 'PageView');
      // Distinct custom event so this page's views never get lumped in with the
      // site-wide PageView count fired on every other page (see MetaPixel.tsx).
      // Standard PageView above is KEPT too — Meta ad campaigns running on the
      // "Landing Page Views" objective optimize against the standard event name,
      // so dropping it would break that ad-delivery signal. This custom event is
      // purely for OUR OWN attribution: it shows as its own row in Events Manager
      // and can be used directly to build a Custom Conversion or Custom Audience
      // scoped to exactly this ads landing page, with no URL-rule matching needed.
      fbq('trackCustom', 'CatalogPageView', { content_name: 'Meta Ads Catalog Landing Page' });
    </script>
    <noscript><img height="1" width="1" style="display:none" src="https://www.facebook.com/tr?id=${PIXEL_ID}&ev=PageView&noscript=1" alt="" /></noscript>`
    : "";

  // Not env-gated — this feeds the order record, not just analytics.
  const attributionHead = `
    <script>
      // Attribution capture, inlined: this is the ad's landing URL, so fbclid
      // and utm_* exist here and nowhere else, and a Route Handler never mounts
      // the React tree that would otherwise run lib/attribution.ts.
      // Same \`rp_attr\` cookie and shape — keep the two in step.
      (function () {
        try {
          var q = new URLSearchParams(window.location.search);
          var pick = function (k) {
            var v = q.get(k);
            if (!v) return undefined;
            v = v.trim().slice(0, 300);
            return v.length ? v : undefined;
          };
          var a = {
            utmSource: pick('utm_source'),
            utmMedium: pick('utm_medium'),
            utmCampaign: pick('utm_campaign'),
            utmContent: pick('utm_content'),
            utmTerm: pick('utm_term'),
            fbclid: pick('fbclid'),
            gclid: pick('gclid')
          };
          var hasMarker = Object.keys(a).some(function (k) { return a[k]; });
          if (!hasMarker) return;
          a.touchAt = Date.now();
          // Keep the original fbclidAt on reload — same rule as lib/attribution.ts.
          // /catalog carries fbclid on nearly every load (ad-link reloads, in-app
          // browser refreshes), so resetting it each time would keep sliding the
          // rebuilt _fbc's creation time forward for exactly the traffic this
          // feature exists to attribute.
          var existingRaw = document.cookie.match(/(?:^|; )rp_attr=([^;]*)/);
          var existing;
          try { existing = existingRaw ? JSON.parse(decodeURIComponent(existingRaw[1])) : null; } catch (e) { existing = null; }
          if (a.fbclid) {
            a.fbclidAt = (existing && existing.fbclid === a.fbclid && existing.fbclidAt) ? existing.fbclidAt : a.touchAt;
          }
          a.referrer = (document.referrer || '').slice(0, 300) || undefined;
          var sp = new URLSearchParams(window.location.search);
          ['email','userEmail','phone','userPhone','token','dt','password','otp']
            .forEach(function (k) { sp.delete(k); });
          var sq = sp.toString();
          a.landingPage = (window.location.pathname + (sq ? '?' + sq : '')).slice(0, 300);

          var compact = {};
          Object.keys(a).forEach(function (k) { if (a[k]) compact[k] = a[k]; });

          var secure = window.location.protocol === 'https:' ? '; Secure' : '';
          document.cookie = 'rp_attr=' + encodeURIComponent(JSON.stringify(compact)) +
            '; Path=/; Max-Age=' + (90 * 24 * 60 * 60) + '; SameSite=Lax' + secure;
        } catch (e) { /* never break the landing page over attribution */ }
      })();
    </script>`;

  const POSTHOG_KEY = process.env.NEXT_PUBLIC_POSTHOG_KEY || "";
  const POSTHOG_HOST = process.env.NEXT_PUBLIC_POSTHOG_HOST || "https://us.posthog.com";

  const postHogHead = isProd && POSTHOG_KEY
    ? `
    <script>
      !function(t,e){var o,n,p,r;e.__SV||(window.posthog=e,e._i=[],e.init=function(i,s,a){function g(t,e){var o=e.split(".");2==o.length&&(t=t[o[0]],e=o[1]),t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}}(p=t.createElement("script")).type="text/javascript",p.crossOrigin="anonymous",p.async=!0,p.src=s.api_host.replace(".i.posthog.com","-assets.i.posthog.com")+"/static/array.js",(r=t.getElementsByTagName("script")[0]).parentNode.insertBefore(p,r);var u=e;for(void 0!==a?u=e[a]=[]:a="posthog",u.people=u.people||[],u.toString=function(t){var e="posthog";return"posthog"!==a&&(e+="."+a),t||(e+=" (stub)"),e},u.people.toString=function(){return u.toString(1)+".people (stub)"},o="init capture register register_once register_for_session unregister unregister_for_session getFeatureFlag getFeatureFlagPayload isFeatureEnabled reloadFeatureFlags updateEarlyAccessFeatureEnrollment getEarlyAccessFeatures on onFeatureFlags onSessionId getSurveys getActiveMatchingSurveys renderSurvey canRenderSurvey getNextSurveyStep identify setPersonProperties group resetGroups setPersonPropertiesForFlags resetPersonPropertiesForFlags setGroupPropertiesForFlags resetGroupPropertiesForFlags reset get_distinct_id getGroups get_session_id get_session_replay_url alias set_config startSessionRecording stopSessionRecording sessionRecordingStarted captureException loadToolbar get_property getSessionProperty createPersonProfile opt_in_capturing opt_out_capturing has_opted_in_capturing has_opted_out_capturing clear_opt_in_out_capturing debug getPageViewId captureTraceFeedback captureTraceMetric".split(" "),n=0;n<o.length;n++)g(u,o[n]);e._i.push([i,s,a])},e.__SV=1)}(document,window.posthog||[]);
      posthog.init('${POSTHOG_KEY}', {
        api_host: '${POSTHOG_HOST}',
        person_profiles: 'identified_only' // or 'always' depending on your PostHog settings
      });
      posthog.capture('$pageview');
      posthog.capture('CATALOG_PAGE_VIEWED', { page_path: '/catalog' });
    </script>`
    : "";

  const ga4ClarityHead = isProd
    ? `
    <!-- Google Analytics (GA4) -->
    <script async src="https://www.googletagmanager.com/gtag/js?id=G-HZRRNVRFNF"></script>
    <script>
      window.dataLayer = window.dataLayer || [];
      function gtag(){dataLayer.push(arguments);}
      gtag('js', new Date());
      gtag('config', 'G-HZRRNVRFNF');
    </script>
    <!-- Microsoft Clarity -->
    <script>
      (function(c,l,a,r,i,t,y){
          c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
          t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
          y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
      })(window, document, "clarity", "script", "wekbpk0mzc");
    </script>`
    : "";

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<meta name="robots" content="noindex,nofollow">
<title>More from RentPrompts</title>
<link rel="preconnect" href="https://assets.rentprompts.com">
<link rel="dns-prefetch" href="https://assets.rentprompts.com">
<link rel="preconnect" href="https://rentprompts.com">
${preloadTags}
${pixelHead}
${attributionHead}
${postHogHead}
${ga4ClarityHead}
<style>
  :root {
    --bg: #ffffff;
    --text: #111827;
    --muted: #6b7280;
    --gap: 24px;
    --radius: 10px;
    --maxwidth: 900px;
  }

  * { box-sizing: border-box; }

  body {
    margin: 0;
    background: var(--bg);
    color: var(--text);
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
    -webkit-font-smoothing: antialiased;
  }

  .wrap {
    max-width: var(--maxwidth);
    margin: 0 auto;
    padding: 24px 20px 48px;
  }

  header {
    display: flex;
    align-items: center;
    gap: 16px;
    margin-bottom: 28px;
  }

  header .close {
    font-size: 26px;
    line-height: 1;
    background: none;
    border: none;
    cursor: pointer;
    color: var(--text);
    padding: 4px;
  }

  header h1 {
    font-size: 24px;
    font-weight: 800;
    margin: 0;
  }

  /* 2-column masonry (Pinterest-style) */
  .grid {
    column-count: 2;
    column-gap: var(--gap);
  }

  .card {
    text-decoration: none;
    color: inherit;
    display: inline-block;
    width: 100%;
    margin-bottom: var(--gap);
    break-inside: avoid;
    -webkit-column-break-inside: avoid;
    transition: transform .15s ease;
  }
  .card:hover { transform: translateY(-3px); }

  .card .thumb {
    width: 100%;
    height: auto;
    display: block;
    border-radius: var(--radius);
    background: #f3f4f6;
  }

  .card .title {
    margin-top: 12px;
    font-size: 17px;
    font-weight: 700;
    line-height: 1.3;
  }

  /* Mobile: keep 2 columns like the reference, tighten spacing */
  @media (max-width: 560px) {
    :root { --gap: 16px; }
    header h1 { font-size: 20px; }
    .card .title { font-size: 15px; }
  }

  /* Very small screens: single column */
  @media (max-width: 360px) {
    .grid { column-count: 1; }
  }
</style>
</head>
<body>
  <div class="wrap">
    <header>
      <button class="close" aria-label="Close" onclick="history.back()">&times;</button>
      <h1>More from RentPrompts</h1>
    </header>

    <div class="grid" id="grid"></div>
  </div>

  <script>
    // ─── Edit this list: add / remove items here ───────────────
    // Each item: { img: "image url", href: "link url", title: "text", id: "product.id", value: price }
    const items = ${itemsJson};
    // ───────────────────────────────────────────────────────────

    const grid = document.getElementById("grid");
    grid.innerHTML = items.map(function (it, index) {
      // First 4 images are preloaded in head, so we can eager load them
      const loading = index < 4 ? 'eager' : 'lazy';
      return '<a class="card" href="' + it.href + '" target="_blank" rel="noopener" data-content-id="' + it.id + '" data-content-name="' + it.title + '" data-value="' + it.value + '">' +
               '<img class="thumb" src="' + it.img + '" alt="' + it.title + '" loading="' + loading + '">' +
               '<div class="title">' + it.title + '</div>' +
             '</a>';
    }).join("");

    // Prefetch product pages on hover/touchstart for instant redirect
    let prefetched = new Set();
    function prefetchUrl(url) {
      if (prefetched.has(url)) return;
      prefetched.add(url);
      const link = document.createElement('link');
      link.rel = 'prefetch';
      link.href = url;
      document.head.appendChild(link);
    }
    
    grid.addEventListener('mouseover', function(e) {
      const a = e.target.closest('.card');
      if (a && a.href) prefetchUrl(a.href);
    });
    grid.addEventListener('touchstart', function(e) {
      const a = e.target.closest('.card');
      if (a && a.href) prefetchUrl(a.href);
    }, {passive: true});

    // Meta Pixel: track a catalogue-item click as ViewContent.
    // Cards open in a new tab (target="_blank"), so this tab stays alive and
    // the pixel beacon is never at risk of being cancelled by navigation.
    grid.addEventListener("click", function (e) {
      const a = e.target.closest(".card");
      if (!a) return;
      
      if (typeof window.fbq === "function") {
        window.fbq("track", "ViewContent", {
          content_type: "product",
          content_ids: [a.dataset.contentId],
          content_name: a.dataset.contentName,
          value: Number(a.dataset.value) || 0,
          currency: "INR",
        });
      }
    });
  </script>
</body>
</html>`;
}

/**
 * Refresh each item's price from the live product record — the hardcoded list
 * drifts, and an ad promising ₹249 that charges ₹299 reads as bait-and-switch.
 * Cached hourly. Any failure leaves the hardcoded value untouched.
 */
async function withLivePrices(list: CatalogItem[]): Promise<CatalogItem[]> {
  const base = process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL;
  if (!base) return list;

  const priced = await Promise.all(
    list.map(async (item) => {
      // Must use productbyslug, not /api/products/:id — the Products collection
      // denies read on that URL, so the REST route always 403s.
      const slug = item.href.split("/product/")[1]?.split(/[?#]/)[0];
      if (!slug) return item;

      try {
        // Explicit timeout: this is the live ads landing page, so a slow/hung
        // downstream fetch must fall back to the hardcoded price, not stall the
        // page waiting on whatever timeout a fronting proxy happens to impose.
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 4000);
        let res: Response;
        try {
          res = await fetch(
            `${base}/api/products/productbyslug/${encodeURIComponent(slug)}`,
            { next: { revalidate: 3600 }, signal: controller.signal },
          );
        } finally {
          clearTimeout(timeout);
        }
        if (!res.ok) return item;
        const json = await res.json();
        const p = json?.data;
        if (!json?.success || !p) return item;

        // Mirror create-product-order: discountedPrice wins when lower.
        const price = typeof p.price === "number" ? p.price : null;
        const discounted = typeof p.discountedPrice === "number" ? p.discountedPrice : null;
        const live =
          discounted !== null && price !== null && discounted >= 0 && discounted < price
            ? discounted
            : price;
        return live !== null && live > 0 ? { ...item, value: live } : item;
      } catch {
        return item;
      }
    }),
  );

  return priced;
}

export async function GET() {
  const live = await withLivePrices(items);
  return new NextResponse(buildHtml(live), {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "X-Robots-Tag": "noindex, nofollow",
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
