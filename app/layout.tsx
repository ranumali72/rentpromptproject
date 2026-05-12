// import AssistantBubble from "@/components/AssistantBubble";
import "./globals.css";
import "../components/Render/global.css";
import type { Metadata } from "next";
import { Cabin } from "next/font/google";
import { Providers } from "@/components/Providers";
const cabin = Cabin({ subsets: ["latin"], display: "block" });
import { Toaster } from "sonner";
import { cookies } from "next/headers";
import { getServerSideUser } from "@/lib/payload-utils";
import { CoinBalanceProvider } from "@/components/coin-balance-initializer";
import LayoutWrapper from "@/components/main/LayoutWrapper";
import TopLoadingBar from "@/components/topLoadingBar";
import Script from "next/script";
import MetaPixel from "@/components/MetaPixel";
import dynamic from "next/dynamic";
const AmplitudeProvider = dynamic(() => import("@/components/AmplitudeProvider"), { ssr: false });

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
  const user = 'user' in response ? response.user : null;

  return (
    <html lang="en" className="no-scrollbar">
      <head>
        {/* ── Critical: inline dark background before any CSS file loads.
            Eliminates the white flash window between HTML parse and stylesheet load. ── */}
        <style dangerouslySetInnerHTML={{ __html: `html,body{background-color:#070010;color:#e8e4f7}` }} />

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

            {/* ✅ Facebook Pixel with advanced matching */}
            <MetaPixel email={user?.email} />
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
    
        <AmplitudeProvider userId={user?.id} />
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
