import "./globals.css";
// import Header from "@/components/Header";
import type { Metadata } from "next";
import { Cabin } from "next/font/google";
import Providers from "@/components/Providers";
const cabin = Cabin({ subsets: ["latin"] });
import { Toaster } from "sonner";
import Footer from "@/components/Footer";
// import SecondaryNav from "@/components/SecondaryNav";
import Script from "next/script";
import { cookies } from "next/headers";
import HeaderItems from "@/components/ui/header/headeritems";
import { getServerSideUser } from "@/lib/payload-utils";

export const metadata:Metadata = process.env.SERVER_ENV === 'prod' 
? {
  title: {
    default: "RentPrompts - We’re RARE",
    template: "RentPrompts - %s",
  },
  metadataBase: new URL("https://rentprompts.com"),
  alternates: {
    canonical: "/",
  },
  description: "One Stop Marketplace for Generative AI",
    twitter: {
    card: "summary_large_image",
    title: "RentPrompts - We’re RARE",
    description: "One Stop Marketplace for Generative AI",
    creator: "https://rentprompts.com/",
  },
  verification: {
    google: "s_neV4ms92S8ZM-27si9kwUBcBMpnK_q9mPCH_CyHzo",
  },
  robots: {
    index: true,
    follow: true,
  },
}
: null;

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const nextCookies = cookies();
  const { user } = await getServerSideUser(nextCookies);
  

  return (
    <html lang="en" className="no-scrollbar">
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
      <body className={`${cabin.className} overflow-hidden`}>
        <Providers>
          {/* <Header nextCookies={nextCookies}/>
          <SecondaryNav /> */}
          {/* <HeaderItems user={user} /> */}
          {/* <MainMenu sidebarnav={false}/> */}
          {/* <div className="md:pt-[calc(60px+80px)]"> */}
          {children}
          {/* </div> */}
          {/* <Footer /> */}
        </Providers>
        <Toaster position="top-center" richColors />
      </body>
    </html>
  );
}
