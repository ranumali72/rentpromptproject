"use client";
import { Menu, Plus } from "lucide-react";
import Link from "next/link";
import React, { Suspense, useMemo } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import dynamic from "next/dynamic";

import UserBalance from "../UserBalance";
import StaticUserBalance from "../main/header/staticpricing";


// Lazy load balance components since they're not critical for initial render
// const UserBalance = dynamic(() => import("../UserBalance"), {
//   loading: () => <div className="w-20 h-8 bg-gray-200 animate-pulse rounded" />,
//   ssr: false
// });

// const StaticUserBalance = dynamic(() => import("./header/staticpricing"), {
//   loading: () => <div className="w-20 h-8 bg-gray-200 animate-pulse rounded" />,
//   ssr: false
// });

interface TopHeaderProps {
  title?: string;
  buttonName?: string;
  buttonLink?: string;
  user: any;
}

const CRUMB = "text-sm cursor-default font-normal text-navy-700 text-muted-foreground";

/** Last crumb on /dashboard/email-campaigns: the active ?tab= (campaigns, agent or settings). */
function EmailCampaignsTabCrumb() {
  const tab = useSearchParams().get("tab");
  return <span className={CRUMB}>{tab === "agent" ? "Agent" : tab === "settings" ? "Settings" : "Campaigns"}</span>;
}

const TopHeader: React.FC<TopHeaderProps> = ({
  buttonName,
  buttonLink,
  title,
  user,
}) => {

  const pathname = usePathname();
  
  // Helper function to format segment names
  const formatSegmentName = (segment: string, parent?: string) => {
    // The segment under email-campaigns is a campaign id, not a readable name.
    if (parent === 'email-campaigns') return 'campaign details';
    const formatted = segment.replace(/-/g, " ");
    // Capitalize specific words
    if (formatted.toLowerCase() === "dashboard") return "Dashboard";
    
    // Mappings for 'view' tabs
    if (segment === 'my-history') return 'Joule Transactions';
    if (segment === 'my-orders') return 'My Orders';
    if (segment === 'my-battles') return 'Remix & Battles';
    if (segment === 'my-assets') return 'Top Assets';
    if (segment === 'my-prompts') return 'Top Prompts';
    if (segment === 'my-apps') return 'Top Apps';
    if (segment === 'my-blogs') return 'Blogs';

    return formatted.toLowerCase();
  };
  // const pathSegments = pathname.split("/").filter((segment) => segment !== "");

  // Memoize expensive computations
  const { pathSegments, lastSegment, breadcrumbItems } = useMemo(() => {
    // Filter out empty segments AND 'view' segment
    const segments = pathname.split("/").filter((segment) => segment !== "" && segment !== "view");
    const last = segments.at(-1);

    const items = segments.map((segment, index) => {
      const isLastSegment = index === segments.length - 1;

      
      let pathToSegment = "/" + segments.slice(0, index + 1).join("/");
      
      if (pathname.includes('/view/') && index >= 2) { 
          // Assuming structure /dashboard/analytics/[view]
          // The 'view' segment was filtered out. So if we are past 'analytics', we might need to inject 'view' back into the LINK href.
          const parts = pathToSegment.split('/');
          // parts = ['', 'dashboard', 'analytics', 'my-orders']
          if (parts.length > 3) {
             const before = parts.slice(0, 3).join('/'); // /dashboard/analytics
             const after = parts.slice(3).join('/'); // my-orders
             
             // Special handling for admin view
             if (after === 'admin' || parts.includes('admin')) {
                // If segment is 'admin', redirect to analytics?tab=admin
                if (segment === 'admin') {
                    pathToSegment = `${before}?tab=admin`
                } else if (!parts.includes('view') && segment !== 'admin') {
                     // For children of admin, we might want to keep the view structure logic or rely on standard path
                     // But here logic was for 'view' injection.
                     // If we are at /dashboard/analytics/admin/referral-details (view filtered out)
                     // parts = ['', 'dashboard', 'analytics', 'admin', 'referral-details']
                     // index of 'admin' is 2. index of 'referral-details' is 3.
                     // If current segment is 'referral-details', we want /dashboard/analytics/admin/view/referral-details
                     // But wait, the original logic below injected 'view' if length > 3.
                     // Let's refine.
                     const adminIndex = parts.indexOf('admin');
                     if (adminIndex !== -1 && index > adminIndex) {
                         const adminPath = parts.slice(0, adminIndex+1).join('/');
                         const rest = parts.slice(adminIndex+1).join('/');
                         pathToSegment = `${adminPath}/view/${rest}`;
                     } else {
                         pathToSegment = `${before}/view/${after}`;
                     }
                }
             } else {
                pathToSegment = `${before}/view/${after}`;
             }
          }
      }
      
      // Override for strictly 'admin' segment click
      if (segment === 'admin') {
          // Find path to analytics
          const analyticsIndex = segments.indexOf('analytics');
          if (analyticsIndex !== -1) {
              pathToSegment = "/" + segments.slice(0, analyticsIndex + 1).join("/") + "?tab=admin";
          }
      }

      const isExcludedSegment = segment === "create";

      return {
        segment,
        pathToSegment,
        isLastSegment,
        isExcludedSegment,
        key: `${segment}-${index}`,
      };
    });

    // The email-campaigns list is one route with tabs in ?tab=: the page crumb links back and the tab follows it.
    if (last === "email-campaigns") items[items.length - 1].isLastSegment = false;

    return {
      pathSegments: segments,
      lastSegment: last,
      breadcrumbItems: items,
    };
  }, [pathname]);

  // Memoize the title display
  const displayTitle = useMemo(() => {
    return lastSegment?.replace(/-/g, " ") || "Home";
  }, [lastSegment]);

  return (
    <nav className="sticky top-0 z-40 m-3 md:m-4 flex flex-row flex-wrap items-center justify-between rounded-xl p-2 backdrop-blur-xl bg-muted-foreground/20 px-3 sm:px-4 md:top-4 gap-2"> 
      {/* Left section: Breadcrumb and Create button */}
      <div className="flex flex-wrap items-center gap-3 flex-1 min-w-0">
        {/* Breadcrumb navigation */}
        <div className="flex flex-wrap items-center text-sm text-muted-foreground">
          {breadcrumbItems.length > 0 ? (
            breadcrumbItems.map((item, index) => {
              const { segment, pathToSegment, isLastSegment, isExcludedSegment, key } = item;

              return (
                <React.Fragment key={key}>
                  {!isLastSegment && !isExcludedSegment ? (
                    <Link
                      prefetch={true}
                      href={(() => {
                        const segments = pathSegments.slice(0, index + 1);
                        if (segments[segments.length - 1] === "blog")
                          segments[segments.length - 1] = "blogs";
                        if (segments[segments.length - 1] === "product")
                          segments[segments.length - 1] = "products";
                        return "/" + segments.join("/");
                      })()}
                      className="text-sm font-normal text-navy-700 hover:underline text-muted-foreground hover:text-secondary-foreground"
                    >
                      {formatSegmentName(segment, pathSegments[index - 1])}
                    </Link>
                  ) : (
                    <span className="text-sm cursor-default font-normal text-navy-700 text-muted-foreground">
                      {formatSegmentName(segment, pathSegments[index - 1])}
                    </span>
                  )}
                  {!isLastSegment && (
                    <span className="mx-1 cursor-default text-sm text-navy-700 hover:text-navy-700 text-muted-foreground">
                      /
                    </span>
                  )}
                </React.Fragment>
              );
            })
          ) : (
            <Link
              prefetch={true}
              href="/"
              className="text-sm font-normal text-navy-700 hover:underline text-muted-foreground"
            >
              Home
            </Link>
          )}
          {lastSegment === "email-campaigns" ? (
            // Isolated in Suspense so useSearchParams never opts every other page using TopHeader out of static rendering.
            <Suspense fallback={<span className={CRUMB}>Campaigns</span>}>
              <EmailCampaignsTabCrumb />
            </Suspense>
          ) : null}
        </div>
        
        {/* Create button - inline on desktop, wraps below on mobile */}
        {buttonLink && (
          <Link prefetch={true} href={buttonLink} className="flex-shrink-0 basis-full sm:basis-auto">
            <div className="flex items-center gap-1 bg-primary text-primary-foreground hover:bg-primary/80 font-semibold px-3 py-1.5 rounded-full transition-colors w-fit">
              <span className="text-sm font-semibold">Create</span>
              <Plus className="h-4 w-4" />
            </div>
          </Link>
        )}
      </div>

      {/* Right side: user balance - always stays on the right */}
      <div className="flex-shrink-0 ml-auto">
        {user?.id ? <UserBalance /> : <StaticUserBalance />}
      </div>
      
    </nav>
  );
};

export default TopHeader;
