"use client";

import { usePathname } from "next/navigation";
import HeaderItems from "@/components/main/header/headeritems";
import FooterItems from "@/components/main/header/footeritems";
import { SidebarComponent } from "./sidebar";
import { BackgroundGenerationBanner } from "@/components/ui/BackgroundGenerationBanner";

export default function LayoutWrapper({
  children,
  user,
}: {
  children: React.ReactNode;
  user: any;
}) {
  const pathname = usePathname();
  const isAcademy =
    pathname.startsWith("/ai-academy") ||
    pathname.startsWith("/checkout/course") ||
    pathname.startsWith("/checkout/workshop") ||
    pathname.startsWith("/thank-you/course-success") ||
    pathname.startsWith("/thank-you/workshop-success") ||
    pathname.startsWith("/thank-you/course-coming-soon") ||
    pathname.startsWith("/thank-you/brochure-download");
  const isDashboard = pathname.startsWith("/dashboard");
  const isAuth =
    pathname.startsWith("/sign-in") ||
    pathname.startsWith("/sign-up") ||
    pathname.startsWith("/forgot-password") ||
    pathname.startsWith("/reset-password") ||
    pathname.startsWith("/verify-email");
  const isBusiness = pathname.startsWith("/business");
  // "Who We Are" (/aboutus) uses the business chrome (BusinessNav/Footer), so
  // the main-app header, sidebar and footer are suppressed here.
  const isAbout = pathname.startsWith("/aboutus");
  const useBareLayout = isAcademy || isDashboard || isAuth || isBusiness || isAbout;

  return (
    <div className="flex flex-col min-h-screen bg-background">
      {/* Header */}
      {!useBareLayout && (
        <div className="sticky top-0 z-[100]">
          <HeaderItems user={user} />
        </div>
      )}

      {/* Main Layout with Sidebar */}
      <div className="flex flex-1 w-full">
        {/* Sidebar */}
        {!useBareLayout && (
          <div className="hidden lg:flex lg:shrink-0 lg:self-stretch">
            <SidebarComponent />
          </div>
        )}

        {/* Main Content — shifts right to clear the fixed sidebar */}
        <div
          className="flex flex-1 flex-col text-foreground min-h-[100dvh] overflow-hidden"
        >
          <main className="flex-1 w-full">{children}</main>

          {/* Footer */}
          {!useBareLayout && <FooterItems />}
        </div>
      </div>

      {/* Global Background Generation Banner */}
      {!isAuth && <BackgroundGenerationBanner />}
    </div>
  );
}
