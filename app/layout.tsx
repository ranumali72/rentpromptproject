import "./globals.css";
import Header from "@/components/Header";
import type { Metadata } from "next";
import { Cabin } from "next/font/google";
import Providers from "@/components/Providers";
const cabin = Cabin({ subsets: ["latin"] });
import { Toaster } from "sonner";
import Footer from "@/components/Footer";
import SecondaryNav from "@/components/SecondaryNav";
import Script from "next/script";

export const metadata: Metadata = {
  title: {
    default: "RentPrompts - We’re RARE",
    template: "RentPrompts - %s",
  },
  metadataBase: new URL("https://rentprompts.com"),
  alternates: {
    canonical: "/",
    languages: {
      "en-US": "/en-US",
      "de-DE": "/de-DE",
    },
  },
  description: "One Stop Marketplace for all your generatives",
    twitter: {
    card: "summary_large_image",
    title: "RentPrompts - We’re RARE",
    description: "One Stop Marketplace for all your generatives",
    creator: "https://rentprompts.com/",
  },
  verification: {
    google: "s_neV4ms92S8ZM-27si9kwUBcBMpnK_q9mPCH_CyHzo",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=G-S8TFD37YL7`}
        strategy="afterInteractive"
      />
      <Script id="G-S8TFD37YL7" strategy="afterInteractive">
        {`
          window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());

  gtag('config', 'G-S8TFD37YL7');

        `}
      </Script>
      <body className={cabin.className}>
        <Providers>
          <Header />
          <SecondaryNav />
          {/* <MainMenu sidebarnav={false}/> */}
          {children}
          <Footer />
        </Providers>
        <Toaster position="top-center" richColors />
      </body>
    </html>
  );
}
