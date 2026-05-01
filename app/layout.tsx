// import AssistantBubble from "@/components/AssistantBubble";
import "./globals.css";
import "../components/Render/global.css";
import type { Metadata } from "next";
import { Cabin } from "next/font/google";
import { Providers } from "@/components/Providers";
const cabin = Cabin({ subsets: ["latin"], display: "swap" });
import { Toaster } from "sonner";
import { cookies } from "next/headers";
import { getServerSideUser } from "@/lib/payload-utils";
import { CoinBalanceProvider } from "@/components/coin-balance-initializer";
import LayoutWrapper from "@/components/main/LayoutWrapper";
import TopLoadingBar from "@/components/topLoadingBar";
import PageHead from "./pagehead";
import Head from "next/head";
import Script from "next/script";
//import LayoutWrapper from "@/components/LayoutWrapper";
<link rel="preload" href="/fonts/Inter.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />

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
  robots: {
    index: true,
    follow: true,
  },
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const nextCookies = cookies();
  const response = await getServerSideUser(nextCookies);
  const { user } = response;

  return (
    <html lang="en" className="no-scrollbar">
      <head>
        {/* ── Performance: preload critical auth image (LCP on sign-in/up page) ── */}
        <link
          rel="preload"
          href="https://assets.rentprompts.com/Celestial%20Laptop%20Mockup-cb3adf3d5af1.webp"
          as="image"
          type="image/webp"
          fetchPriority="high"
        />
        {/* ── Performance: early DNS + connection to Cloudflare R2 CDN ── */}
        <link rel="preconnect" href={process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2 ?? "https://testassets.rentprompts.com"} crossOrigin="anonymous" />
        <link rel="dns-prefetch" href={process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2 ?? "https://testassets.rentprompts.com"} />

        {/* ✅ Organization Schema */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Corporation",
              "name": "RentPrompts",
              "url": "https://rentprompts.com/",
              "logo": "https://rentprompts.com/favicon.ico",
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
            __html: JSON.stringify({
              "@context": "https://schema.org/",
              "@type": "WebSite",
              "name": "RentPrompts",
              "url": "https://rentprompts.com/",
              "potentialAction": {
                "@type": "SearchAction",
                "target": "https://rentprompts.com/search?q={search_term_string}",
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

            {/* ✅ Facebook Pixel */}
            <Script id="facebook-pixel" strategy="afterInteractive">
              {`
                !function(f,b,e,v,n,t,s)
                {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
                n.callMethod.apply(n,arguments):n.queue.push(arguments)};
                if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
                n.queue=[];t=b.createElement(e);t.async=!0;
                t.src=v;s=b.getElementsByTagName(e)[0];
                s.parentNode.insertBefore(t,s)}(window, document,'script',
                'https://connect.facebook.net/en_US/fbevents.js');
                fbq('init', '1579238653222915');
                fbq('track', 'PageView');
              `}
            </Script>

            <noscript>
              <img
                height="1"
                width="1"
                style={{ display: "none" }}
                src="https://www.facebook.com/tr?id=1579238653222915&ev=PageView&noscript=1"
                alt="facebook pixel"
              />
            </noscript>
          </>
        )}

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
    
        <TopLoadingBar />
        <CoinBalanceProvider initialBalance={user?.coinBalance ?? 0}>
          <Providers initialUser={user}>
            <LayoutWrapper user={user}>
              {children}
            </LayoutWrapper>
          </Providers>
        </CoinBalanceProvider>
        {/* <AssistantBubble /> */}
        <Toaster position="top-center" richColors toastOptions={{ style: { paddingLeft: '20px', paddingRight: '20px' } }} />
      </body>
    </html>
  );
}
