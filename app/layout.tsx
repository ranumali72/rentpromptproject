// import AssistantBubble from "@/components/AssistantBubble";
import "./globals.css";
import "../components/Render/global.css";
import type { Metadata } from "next";
import localFont from "next/font/local";
import { Providers } from "@/components/Providers";
const cabin = localFont({
  src: "./fonts/Cabin.woff2",
  display: "swap",
  fallback: ["system-ui", "sans-serif"],
});
import { Toaster } from "sonner";
import { cookies } from "next/headers";
import { CoinBalanceProvider } from "@/components/coin-balance-initializer";
import LayoutWrapper from "@/components/main/LayoutWrapper";
import TopLoadingBar from "@/components/topLoadingBar";
import Script from "next/script";
import MetaPixel from "@/components/MetaPixel";
import { GlobalErrorBoundary } from "@/components/GlobalErrorBoundary";
import { WebVitalsReporter } from "@/components/WebVitalsReporter";
import GoogleOneTap from "@/components/Auth/GoogleOneTap";
import { jsonLdHtml } from "@/app/utils/jsonLd";

import { PostHogProvider, ConsentGatedScripts, CookieConsentBanner, ActivityTracker } from "./layout.islands";
// Production URLs on production and on beta with SEO_PREVIEW=true (so the preview shows the
// exact canonical/og:url production will emit); indexing is still production-only (below).
const metadataBaseUrl =
  process.env.SERVER_ENV === "prod" || process.env.SEO_PREVIEW === "true"
    ? "https://rentprompts.com"
    : process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  title: {
    default: "One Stop Generative AI Marketplace",
    template: "%s",
  },
  metadataBase: new URL(metadataBaseUrl),
  other: { google: "notranslate" },
  // No default canonical here: metadata merges shallowly, so a root canonical
  // of "/" is inherited by every page that doesn't set its own and tells search
  // engines each of them is a duplicate of the homepage. The homepage and every
  // indexable route declare their own self-canonical.
  description:
    "Create, Explore and Monetize AI Apps. Generate and Sell Assets, Images, Audio, Video and Prompts. Learn with Community and Earn with AI Bounties.",
  twitter: {
    card: "summary_large_image",
    title: "One Stop Generative AI Marketplace",
    description:
      "Create, Explore and Monetize AI Apps. Generate and Sell Assets, Images, Audio, Video and Prompts. Learn with Community and Earn with AI Bounties.",
    creator: "@rentprompt/",
  },
  verification: {
    google: "s_neV4ms92S8ZM-27si9kwUBcBMpnK_q9mPCH_CyHzo",
    // Bing Webmaster Tools ownership (also covers Copilot / DuckDuckGo results).
    // Set BING_SITE_VERIFICATION to the token Bing shows when adding the site;
    // the tag is omitted while it is unset.
    ...(process.env.BING_SITE_VERIFICATION
      ? { other: { "msvalidate.01": process.env.BING_SITE_VERIFICATION } }
      : {}),
  },
  // Only production is indexable. Non-prod deploys (beta/revamp/previews) are
  // marked noindex,nofollow so staging copies never enter any search index.
  robots:
    process.env.SERVER_ENV === "prod"
      ? { index: true, follow: true }
      : { index: false, follow: false },
};

/**
 * Decode the user from the JWT cookie WITHOUT any network call. Payload embeds
 * `id` + `email` in the token, plus `role`/`accountStatus`/`user_name`/
 * `profileImageUrl` via saveToJWT — enough to render the logged-in shell
 * (including the real avatar and name, OIDC-style) instantly. Volatile data
 * (coin balance, counts) is hydrated client-side by UserContext, which
 * refetches on every page load. Previously this layout did
 * `await getServerSideUser()` (an meapi HTTP call) here, which blocked the ENTIRE
 * page's HTML on a network round-trip. This decode is synchronous and instant.
 */
async function getSeedUserFromCookie() {
  // Read outside the try: from Next 15 on, cookies() signals "this page is
  // dynamic" by throwing during prerender, and a catch here would swallow that,
  // letting Next prerender every page statically with a logged-out shell.
  const token = (await cookies()).get("payload-token")?.value;
  try {
    if (!token) return null;
    const base64 = token.split(".")[1]?.replace(/-/g, "+").replace(/_/g, "/");
    if (!base64) return null;
    // Buffer (not atob) — atob mangles multi-byte UTF-8, e.g. names with
    // accents or emoji in the user_name claim.
    const payload = JSON.parse(Buffer.from(base64, "base64").toString("utf8"));
    if (!payload?.id) return null;
    // Treat expired tokens as logged-out — matches the previous server-validated
    // behaviour (meapi would have rejected an expired token → logged-out shell).
    if (payload.exp && payload.exp * 1000 < Date.now()) return null;
    return {
      id: payload.id,
      email: payload.email,
      role: payload.role,
      accountStatus: payload.accountStatus,
      name: payload.user_name,
      profileImageUrl: payload.profileImageUrl,
      // Token issue time — UserContext uses it to pace the avatar-cookie refresh.
      iat: payload.iat,
    } as any;
  } catch {
    return null;
  }
}

// Internal QA exclusion, decided on the server so staff addresses never ship in
// the client bundle. Mirrors isTrackingExcluded() in the backend's meta-capi.ts.
//
// Email-only: an earlier version also matched by IP (via next/headers'
// headers()) to catch QA testing logged out, but that broke every page render
// locally the moment this function actually ran — reverted rather than spend
// deploy time debugging a headers()/Suspense interaction in this Next 13.5.11
// app. The backend's isTrackingExcluded() (utilities/meta-capi.ts) already
// covers IP for the CAPI Purchase event, which is the metric that actually
// matters; this only ever protected the far less consequential PageView.
function isTrackingExcluded(email?: string | null): boolean {
  if (!email) return false;
  const list = (raw?: string) =>
    (raw || "").split(",").map((s) => s.trim().toLowerCase()).filter(Boolean);
  const e = email.trim().toLowerCase();
  if (list(process.env.ANALYTICS_EXCLUDED_EMAILS).includes(e)) return true;
  const domain = e.split("@")[1];
  return !!domain && list(process.env.ANALYTICS_EXCLUDED_EMAIL_DOMAINS).includes(domain);
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getSeedUserFromCookie();

  return (
    // data-scroll-behavior: globals.css sets `scroll-behavior: smooth` on <html> (for in-page
    // anchor links). Without this attribute Next.js 15.4+ no longer turns it off during route
    // changes, so every navigation from a scrolled page landed at the bottom of the new page
    // (footer showing) and then visibly scrolled up to the top.
    // translate="no": browser auto-translate and extensions rewrite text nodes, then React's removeChild
    // throws NotFoundError on the next update (seen on ~15 unrelated pages in the health report).
    <html lang="en" translate="no" className="notranslate no-scrollbar" data-scroll-behavior="smooth">
      <head>
        {/* ── Critical inline styles — applied before ANY external CSS or JS loads.
            1. Dark background + text: prevents white-background FOUC.
            2. CSS variables (--border, --input, --background): Tailwind uses
               hsl(var(--border)) for border-color on every element. Without these,
               borders fall back to currentColor (white) → white lines on every
               input, card, header, sidebar during the CSS loading window.
            3. border-color reset: covers elements before Tailwind base applies. ── */}
        <style dangerouslySetInnerHTML={{ __html: `
          html,body{background-color:#070010;color:#e8e4f7}
          :root{
            --background:266.25 100% 3.1373%;
            --foreground:245.4545 40.7407% 94.7059%;
            --border:247.2 22.1239% 22.1569%;
            --input:245 23.5294% 20%;
            --card:266.25 100% 3.1373%;
          }
          *{border-color:hsl(247.2 22.1239% 22.1569%)}
        ` }} />

        {/* ── Storage guard — must run before any app/third-party JS. Where storage is
            blocked (sandboxed iframes, in-app webviews, "block all site data"), merely
            READING window.localStorage throws "Access is denied", and some webviews expose
            it as null — both crashed effects on /ai-apps pages (Health → Errors). If a store
            isn't usable, an in-memory stand-in is installed so existing code keeps working;
            nothing could persist there anyway. A no-op in normal browsers. ── */}
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){function m(){var d={};return{__rpVolatile:true,getItem:function(k){return Object.prototype.hasOwnProperty.call(d,k)?d[k]:null},setItem:function(k,v){d[k]=String(v)},removeItem:function(k){delete d[k]},clear:function(){d={}},key:function(i){return Object.keys(d)[i]||null},get length(){return Object.keys(d).length}}}['localStorage','sessionStorage'].forEach(function(n){var ok=false;try{var s=window[n];if(s){s.setItem('__rp_t','1');s.removeItem('__rp_t');ok=true}}catch(e){}if(!ok){try{Object.defineProperty(window,n,{value:m(),configurable:true})}catch(e){}}})})();`,
          }}
        />

        {/* ── Google Fonts — genuinely non-blocking this time. The stylesheet still
            starts fetching immediately (in parallel with everything else via
            media="print", which browsers treat as low-priority/non-render-blocking
            for screen rendering) and the inline script below flips it to apply once
            loaded. Same exact font list, same final rendered result everywhere these
            fonts are used (public blog posts, the blog editor) — only the loading
            timing changed. <noscript> covers JS-disabled visitors identically to
            before. (The previous plain <link rel="stylesheet"> here was, despite its
            comment, still render-blocking — this replaces it with the real thing.) ── */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        {/* The inline script below flips media to "all" once the sheet loads (non-blocking
            font load), so the client attribute intentionally differs from the SSR HTML. */}
        <link
          id="rp-google-fonts"
          rel="stylesheet"
          media="print"
          suppressHydrationWarning
          href="https://fonts.googleapis.com/css2?family=Abril+Fatface&family=Anton&family=Bebas+Neue&family=Cinzel&family=Cormorant&family=DM+Sans&family=Dancing+Script&family=EB+Garamond&family=Great+Vibes&family=Lobster&family=Merriweather&family=Montserrat&family=Nunito&family=Open+Sans&family=Pacifico&family=Playfair+Display&family=Poppins&family=Raleway&family=Roboto&display=swap"
        />
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){var l=document.getElementById('rp-google-fonts');if(!l)return;var apply=function(){l.media='all';};if(l.sheet){apply();}else{l.addEventListener('load',apply);}})();`,
          }}
        />
        <noscript>
          <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Abril+Fatface&family=Anton&family=Bebas+Neue&family=Cinzel&family=Cormorant&family=DM+Sans&family=Dancing+Script&family=EB+Garamond&family=Great+Vibes&family=Lobster&family=Merriweather&family=Montserrat&family=Nunito&family=Open+Sans&family=Pacifico&family=Playfair+Display&family=Poppins&family=Raleway&family=Roboto&display=swap" />
        </noscript>

        {/* ── Performance: early DNS + connection to Cloudflare R2 CDN ── */}
        <link rel="preconnect" href={process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2 ?? "https://testassets.rentprompts.com"} crossOrigin="anonymous" />
        <link rel="dns-prefetch" href={process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2 ?? "https://testassets.rentprompts.com"} />

        {/* ── Performance: early connection to Razorpay (checkout script host + payment API) ── */}
        <link rel="preconnect" href="https://checkout.razorpay.com" />
        <link rel="dns-prefetch" href="https://checkout.razorpay.com" />
        <link rel="preconnect" href="https://api.razorpay.com" />
        <link rel="dns-prefetch" href="https://api.razorpay.com" />

        {/* ✅ Organization Schema — real logo (≥112px), description + contactPoint
            for AI entity resolution and Google logo rich result. */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: jsonLdHtml({
              "@context": "https://schema.org",
              "@type": "Organization",
              "@id": "https://rentprompts.com/#organization",
              "name": "RentPrompts",
              "url": "https://rentprompts.com/",
              "logo": {
                "@type": "ImageObject",
                "url": "https://rentprompts.com/meta-logo.jpg"
              },
              "description":
                "RentPrompts is an all-in-one generative AI marketplace and community where creators learn AI, build and sell AI apps and prompts, complete paid bounties, and earn from usage across 60+ AI models.",
              "contactPoint": {
                "@type": "ContactPoint",
                "contactType": "customer support",
                "email": "support@rentprompts.com",
                "url": "https://rentprompts.com/contact-us"
              },
              "sameAs": [
                "https://www.linkedin.com/company/crex-rentprompts/",
                "https://www.instagram.com/rentprompts/",
                "https://www.threads.com/@rentprompts",
                "https://x.com/RentPrompts"
              ]
            })
          }}
        />

        {/* ✅ Website Schema with SearchAction */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: jsonLdHtml({
              "@context": "https://schema.org/",
              "@type": "WebSite",
              "@id": "https://rentprompts.com/#website",
              "name": "RentPrompts",
              "url": "https://rentprompts.com/",
              "publisher": { "@id": "https://rentprompts.com/#organization" },
              "potentialAction": {
                "@type": "SearchAction",
                "target": {
                  "@type": "EntryPoint",
                  "urlTemplate": "https://rentprompts.com/marketplace?search={search_term_string}"
                },
                "query-input": "required name=search_term_string"
              }
            })
          }}
        />

        {process.env.SERVER_ENV === "prod" && (
          <Script id="consent-mode-default" strategy="beforeInteractive">
            {`
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('consent', 'default', {
                ad_storage: 'denied',
                ad_user_data: 'denied',
                ad_personalization: 'denied',
                analytics_storage: 'denied',
                functionality_storage: 'granted',
                security_storage: 'granted',
                wait_for_update: 500
              });
            `}
          </Script>
        )}

        {/* ✅ Facebook Pixel with advanced matching — own gate, independent of
            GA4/GTM/Clarity above. META_TRACKING_ENABLED=true is a local-testing
            escape hatch that turns Meta on without flipping SERVER_ENV (which
            would also activate GA4/GTM/PostHog/Clarity). Never set it in prod. */}
        {(process.env.SERVER_ENV === "prod" || process.env.META_TRACKING_ENABLED === "true") &&
          !isTrackingExcluded(user?.email) && <MetaPixel email={user?.email} />}

      </head>

      <body className={cabin.className}>
        <GlobalErrorBoundary>
          {/* ✅ PostHog — PRODUCTION ONLY. Single gate, no override flag. */}
          {process.env.SERVER_ENV === "prod" && <PostHogProvider userId={user?.id} />}
          {/* ✅ GA4 / GTM / Clarity — gated on the visitor's actual consent choice,
              not just SERVER_ENV. See ConsentGatedScripts.tsx's own header comment. */}
          {process.env.SERVER_ENV === "prod" && <ConsentGatedScripts />}

          <WebVitalsReporter />
          <TopLoadingBar />
          <CoinBalanceProvider initialBalance={user?.coinBalance ?? null} initialNonWithdrawableBalance={(user as any)?.nonWithdrawableBalance ?? null}>
            <Providers initialUser={user}>
              <LayoutWrapper user={user}>
                {children}
              </LayoutWrapper>
              {!user && <GoogleOneTap />}
              {/* Rendered in every environment (unlike the trackers above) so the
                  banner UI itself is testable without SERVER_ENV=prod — see
                  CookieConsentBanner.tsx's header comment. */}
              <CookieConsentBanner />
              {/* First-party activity beacon: consent-gated inside, so safe in every environment (kill switch: NEXT_PUBLIC_ACTIVITY_TRACKING=off). */}
              <ActivityTracker />
            </Providers>
          </CoinBalanceProvider>
          {/* <AssistantBubble /> */}
          {/* offset, actionButtonStyle and the border colours keep sonner 1.x's look
              (sonner 2 moved the toaster to 24px, bolded action buttons and
              retinted the rich-colour borders). */}
          <Toaster
            position="top-center"
            richColors
            offset={32}
            toastOptions={{ style: { paddingLeft: '20px', paddingRight: '20px' }, actionButtonStyle: { fontWeight: 400 } }}
            style={{
              '--success-border': 'hsl(145, 92%, 91%)',
              '--info-border': 'hsl(221, 91%, 91%)',
              '--warning-border': 'hsl(49, 91%, 91%)',
            } as React.CSSProperties}
          />
        </GlobalErrorBoundary>
      </body>
    </html>
  );
}
