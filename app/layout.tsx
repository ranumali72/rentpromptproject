import AssistantBubble from "@/components/AssistantBubble";
import "./globals.css";
// import Header from "@/components/Header";
import type { Metadata } from "next";
import { Cabin } from "next/font/google";
import { Providers } from "@/components/Providers";
const cabin = Cabin({ subsets: ["latin"] });
import { Toaster } from "sonner";
// import SecondaryNav from "@/components/SecondaryNav";
import Script from "next/script";
import { cookies, headers } from "next/headers";   // ⬅️ added headers
import { getServerSideUser } from "@/lib/payload-utils";

import FooterItems from "@/components/ui/header/footeritems";
import { redirect } from "next/navigation";
import { CoinBalanceProvider } from "@/components/coin-balance-initializer";
import { SidebarComponent } from "@/components/ui/sidebar";
import HeaderItems from "@/components/ui/header/headeritems";
import Footer from "@/components/Footer";
import LayoutWrapper from "@/components/LayoutWrapper";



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

            <LayoutWrapper user={user}>{children}</LayoutWrapper>
            <div className="flex flex-col min-h-screen bg-background">
              {/* Header */}
              <div className="sticky top-0 z-50">
                <HeaderItems user={user} />
              </div>

              {/* Main Layout with Sidebar */}
              <div className="flex flex-1">
                {/* Sidebar */}
                <SidebarComponent />

                {/* Main Content */}
                <div className="flex-1 flex flex-col overflow-clip">
                  <main className="flex-1 pt-4 md:pt-6 lg:pt-8">
                    {children}
                  </main>

                  {/* Footer */}
                  <FooterItems />
                </div>
              </div>
            </div>

          </Providers>
        </CoinBalanceProvider>
        <AssistantBubble />
        <Toaster position="top-center" richColors />
      </body>
    </html>
  );
}