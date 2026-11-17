"use client";

import { usePathname } from "next/navigation";
import dynamic from "next/dynamic";
import HeaderItems from "@/components/main/header/headeritems";
import FooterItems from "@/components/main/header/footeritems";
import { SidebarComponent } from "./sidebar";
import { BackgroundGenerationBanner } from "@/components/ui/BackgroundGenerationBanner";
import { cn } from "@/lib/utils";
import { isFullViewportRoute } from "@/lib/fullViewportRoutes";

// Browser-only (it reads localStorage), and kept out of the first-load bundle.
const SiteAnnouncements = dynamic(() => import("@/components/announcements/SiteAnnouncements"), { ssr: false });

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
  const fullViewport = isFullViewportRoute(pathname);

  return (
    <div
      className={cn(
        "flex flex-col bg-background",
        // Pin to exactly one viewport and make the inner pane the only scroller.
        fullViewport ? "h-[100dvh] overflow-hidden" : "min-h-screen",
      )}
    >
      {/* Admin-managed announcement bar (fixed) + its in-flow spacer, and any pop-up. Sits
          above the header, which offsets itself by --rp-announcement-h. */}
      <SiteAnnouncements />

      {/* Header */}
      {!useBareLayout && (
        <div className="sticky top-0 z-[100]">
          <HeaderItems user={user} />
        </div>
      )}

      {/* Main Layout with Sidebar */}
      <div className={cn("flex flex-1 w-full", fullViewport && "min-h-0")}>
        {/* Sidebar */}
        {!useBareLayout && (
          <div className="hidden lg:flex lg:shrink-0 lg:self-stretch">
            <SidebarComponent />
          </div>
        )}

        {/* Main Content — shifts right to clear the fixed sidebar */}
        <div
          className={cn(
            // min-w-0: overflow-hidden used to give this flex item an automatic min-width of 0;
            // overflow-clip (below) doesn't, so it's set explicitly or wide content stretches the column.
            "flex flex-1 flex-col text-foreground min-w-0",
            // min-h-0 lets this column shrink to the viewport so its child can own
            // the scroll; min-h-[100dvh] would force it past the available height.
            fullViewport
              // The site header is position:fixed (Header.tsx), so it occupies no
              // flow space and would overlap this column. Pad by its real declared
              // height (min-h-[56px] sm:min-h-[64px]) instead of the single 4rem
              // each full-viewport page used to hardcode — which was 8px too tall
              // on mobile. Declared once here so the pages don't have to know.
              ? "min-h-0 pt-14 sm:pt-16 overflow-hidden"
              // overflow-clip, not overflow-hidden: same clipping, but it doesn't turn this
              // column into a scroll container — which silently disabled position:sticky
              // for every page inside it (e.g. the bounty detail action panel).
              : "min-h-[100dvh] overflow-clip",
          )}
        >
          {/* One screen of minimum height keeps the homepage footer (FooterItems, below)
              out of the first screen while the page is still loading — the same job
              PageFrame does for the main-app footer. */}
          <main
            className={cn(
              "flex-1 w-full",
              fullViewport ? "min-h-0 flex flex-col" : "min-h-[100dvh]",
            )}
          >
            {children}
          </main>

          {/* Footer — omitted on full-viewport routes, which have no room for it
              and must not become body-scrollable just to reach it. */}
          {!useBareLayout && !fullViewport && <FooterItems />}
        </div>
      </div>

      {/* Global Background Generation Banner */}
      {!isAuth && <BackgroundGenerationBanner />}
    </div>
  );
}
