import AssistantBubble from "@/components/AssistantBubble";
import "./globals.css";
import type { Metadata } from "next";
import { Cabin } from "next/font/google";
import { Providers } from "@/components/Providers";
const cabin = Cabin({ subsets: ["latin"] });
import { Toaster } from "sonner";
import Script from "next/script";
import { cookies } from "next/headers";
import { getServerSideUser } from "@/lib/payload-utils";
import { CoinBalanceProvider } from "@/components/coin-balance-initializer";
<<<<<<< HEAD
import ConditionalSidebar from "@/components/ConditionalSidebar";
import HeaderItems from "@/components/ui/header/headeritems";
import Footer from "@/components/Footer";
import ConditionalMain from "@/components/ConditionalMain";
=======
import LayoutWrapper from "@/components/LayoutWrapper";
>>>>>>> d2d9e7a92fd9c2bc1af17553cf5753216d87aa8e

export const metadata: Metadata =
  process.env.SERVER_ENV === "prod"
    ? {
        title: {
          default: "One Stop Generative AI Marketplace | Rentprompts",
          template: "%s | Rentprompts",
        },
        metadataBase: new URL("https://rentprompts.com"),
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
      }
    : null;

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
        <CoinBalanceProvider initialBalance={user?.coinBalance ?? 0}>
          <Providers>
<<<<<<< HEAD
            <div className="flex flex-col min-h-screen bg-background">
              {/* Header */}
              <div className="sticky top-0 z-50">
                <HeaderItems user={user} />
              </div>

              {/* Main Layout with Sidebar */}
              <div className="flex flex-1">
                {/* Sidebar (hidden on /dashboard via ConditionalSidebar) */}
                <ConditionalSidebar />

                {/* Main Content */}
                <div className="flex-1 flex flex-col overflow-hidden w-full">
                  {/* Adjust top spacing: tight on /dashboard, roomy elsewhere */}
                  <ConditionalMain>
                    {children}
                  </ConditionalMain>

                  {/* Footer */}
                  <FooterItems />
                </div>
              </div>
            </div>
=======
            {/* ✅ Only ONE layout wrapper */}
            <LayoutWrapper user={user}>{children}</LayoutWrapper>
>>>>>>> d2d9e7a92fd9c2bc1af17553cf5753216d87aa8e
          </Providers>
        </CoinBalanceProvider>
        <AssistantBubble />
        <Toaster position="top-center" richColors />
      </body>
    </html>
  );
}
