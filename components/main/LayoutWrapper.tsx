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

  return (
    <div className="flex flex-col min-h-screen bg-background">
      {/* Header */}
      {!isAcademy && !isDashboard && (
        <div className="sticky top-0 z-[100]">
          <HeaderItems user={user} />
        </div>
      )}

      {/* Main Layout with Sidebar */}
      <div className="flex flex-1 w-full">
        {/* Sidebar */}
        {!isAcademy && !isDashboard && (
          <div className="hidden lg:flex lg:shrink-0 lg:self-stretch">
            <SidebarComponent />
          </div>
        )}

        {/* Main Content */}
        <div className="flex flex-1 flex-col text-foreground min-h-[100dvh] overflow-hidden">
          <main className="flex-1 w-full ">{children}</main>

          {/* Footer */}
          {!isAcademy && !isDashboard && <FooterItems />}
        </div>
      </div>

      {/* Global Background Generation Banner */}
      <BackgroundGenerationBanner />
    </div>
  );
}
