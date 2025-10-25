// import AssistantBubble from "@/components/AssistantBubble";
import "./globals.css";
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
//import LayoutWrapper from "@/components/LayoutWrapper";
<link rel="preload" href="/fonts/Inter.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />

const metadataBaseUrl =
  process.env.SERVER_ENV === "prod"
    ? "https://rentprompts.com"
    : process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  title: {
    default: "One Stop Generative AI Marketplace | Rentprompts",
    template: "%s | Rentprompts",
  },
  metadataBase: new URL(metadataBaseUrl),
  alternates: {
    canonical: "/",
  },
  description:
    "Create, Explore and Monetize AI Apps. Generate and Sell Assets, Images, Audio, Video and Prompts. Learn with Community and Earn with AI Bounties.",
  twitter: {
    card: "summary_large_image",
    title: "One Stop Generative AI Marketplace | Rentprompts",
    description:
      "Create, Explore and Monetize AI Apps. Generate and Sell Assets, Images, Audio, Video and Prompts. Learn with Community and Earn with AI Bounties.",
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
      <body className={cabin.className}>
        <TopLoadingBar />
        <CoinBalanceProvider initialBalance={user?.coinBalance ?? 0}>
          <Providers>
            <LayoutWrapper user={user}>
              {children}
            </LayoutWrapper>
          </Providers>
        </CoinBalanceProvider>
        {/* <AssistantBubble /> */}
        <Toaster position="top-center" richColors />
      </body>
    </html>
  );
}
