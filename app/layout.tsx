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
import dynamic from "next/dynamic";
const PostHogProvider = dynamic(() => import("@/components/PostHogProvider"), { ssr: false });
import GoogleOneTap from "@/components/Auth/GoogleOneTap";
import { jsonLdHtml } from "@/app/utils/jsonLd";

const metadataBaseUrl =
  process.env.SERVER_ENV === "prod"
    ? "https://rentprompts.com"
    : process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  title: {
    default: "One Stop Generative AI Marketplace | RentPrompts",
    template: "%s | RentPrompts",
  },
  metadataBase: new URL(metadataBaseUrl),
  alternates: {
    canonical: "/",
  },
  description:
    "Create, Explore and Monetize AI Apps. Generate and Sell Assets, Images, Audio, Video and Prompts. Learn with Community and Earn with AI Bounties.",
  twitter: {
    card: "summary_large_image",
    title: "One Stop Generative AI Marketplace | RentPrompts",
    description:
      "Create, Explore and Monetize AI Apps. Generate and Sell Assets, Images, Audio, Video and Prompts. Learn with Community and Earn with AI Bounties.",
    creator: "@rentprompt/",
  },
  verification: {
    google: "s_neV4ms92S8ZM-27si9kwUBcBMpnK_q9mPCH_CyHzo",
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
function getSeedUserFromCookie() {
  try {
    const token = cookies().get("payload-token")?.value;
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

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = getSeedUserFromCookie();

  return (
    <html lang="en" className="no-scrollbar">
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
        <link
          id="rp-google-fonts"
          rel="stylesheet"
          media="print"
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
                "email": "community@rentprompts.com",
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
              "name": "RentPrompts",
              "url": "https://rentprompts.com/",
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
          <>
            {/* ✅ Google Analytics (GA4) - gtag.js */}
            <Script
              strategy="afterInteractive"
              src="https://www.googletagmanager.com/gtag/js?id=G-HZRRNVRFNF"
            />
            <Script id="ga4-gtag" strategy="afterInteractive">
              {`
                window.dataLayer = window.dataLayer || [];
                function gtag(){dataLayer.push(arguments);}
                gtag('js', new Date());
                gtag('config', 'G-HZRRNVRFNF');
              `}
            </Script>
            {/* End GA4 */}

            {/* ✅ Google Tag Manager (Head) */}
            <Script id="gtm-script" strategy="afterInteractive">
              {`
                (function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
                new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
                j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
                'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
                })(window,document,'script','dataLayer','GTM-NSDT23HR');
              `}
            </Script>
            {/* End Google Tag Manager */}

            {/* ✅ Microsoft Clarity */}
            <Script id="microsoft-clarity" strategy="afterInteractive">
              {`
                (function(c,l,a,r,i,t,y){
                    c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
                    t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
                    y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
                })(window, document, "clarity", "script", "wekbpk0mzc");
              `}
            </Script>

          </>
        )}

        {/* ✅ Facebook Pixel with advanced matching — own gate, independent of
            GA4/GTM/Clarity above. META_TRACKING_ENABLED=true is a local-testing
            escape hatch that turns Meta on without flipping SERVER_ENV (which
            would also activate GA4/GTM/PostHog/Clarity). Never set it in prod. */}
        {(process.env.SERVER_ENV === "prod" || process.env.META_TRACKING_ENABLED === "true") &&
          !isTrackingExcluded(user?.email) && <MetaPixel email={user?.email} />}

      </head>

      <body className={cabin.className}>
      {/* ✅ Google Tag Manager (noscript) — MUST be first inside body */}
        {process.env.SERVER_ENV === "prod" && (
          <noscript>
            <iframe
              src="https://www.googletagmanager.com/ns.html?id=GTM-NSDT23HR"
              height="0"
              width="0"
              style={{ display: "none", visibility: "hidden" }}
            ></iframe>
          </noscript>
        )}
        {/* End Google Tag Manager (noscript) */}

        {/* ✅ PostHog — PRODUCTION ONLY. Single gate, no override flag. */}
        {process.env.SERVER_ENV === "prod" && <PostHogProvider userId={user?.id} />}

        <TopLoadingBar />
        <CoinBalanceProvider initialBalance={user?.coinBalance ?? null} initialNonWithdrawableBalance={(user as any)?.nonWithdrawableBalance ?? null}>
          <Providers initialUser={user}>
            <LayoutWrapper user={user}>
              {children}
            </LayoutWrapper>
            {!user && <GoogleOneTap />}
          </Providers>
        </CoinBalanceProvider>
        {/* <AssistantBubble /> */}
        <Toaster position="top-center" richColors toastOptions={{ style: { paddingLeft: '20px', paddingRight: '20px' } }} />
      </body>
    </html>
  );
}
