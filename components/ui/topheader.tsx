"use client";
import { Menu, Plus } from "lucide-react";
import Link from "next/link";
import React, { useMemo } from "react";
import { usePathname } from "next/navigation";
import dynamic from "next/dynamic";

import UserBalance from "../UserBalance";
import StaticUserBalance from "../main/header/staticpricing";
import { useSidebarStore } from "@/lib/store/sidebarStore";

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

const TopHeader: React.FC<TopHeaderProps> = ({
  buttonName,
  buttonLink,
  title,
  user,
}) => {
  const { toggleSidebar } = useSidebarStore();
  const pathname = usePathname();
  // const pathSegments = pathname.split("/").filter((segment) => segment !== "");

  // Memoize expensive computations
  const { pathSegments, lastSegment, breadcrumbItems } = useMemo(() => {
    const segments = pathname.split("/").filter((segment) => segment !== "");
    const last = segments.at(-1);

    const items = segments.map((segment, index) => {
      const isLastSegment = index === segments.length - 1;
      const pathToSegment = "/" + segments.slice(0, index + 1).join("/");
      const isExcludedSegment = segment === "create";

      return {
        segment,
        pathToSegment,
        isLastSegment,
        isExcludedSegment,
        key: `${segment}-${index}`,
      };
    });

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
    <nav className="sticky top-4 z-40 m-4 flex flex-row flex-wrap items-center justify-between rounded-xl p-2 backdrop-blur-xl bg-muted-foreground/20 px-3 sm:px-4">
      <div>
        <div className="flex flex-wrap items-center gap-3 min-w-0 ">
          <div className="flex flex-wrap items-center text-sm text-muted-foreground">
            {pathSegments.length > 0 ? (
              pathSegments.map((segment, index) => {
                const isLastSegment = index === pathSegments.length - 1;
                const pathToSegment =
                  "/" + pathSegments.slice(0, index + 1).join("/");
                const isExcludedSegment = segment === "create";

                return (
                  <React.Fragment key={index}>
                    {!isLastSegment && !isExcludedSegment ? (
                      <Link
                        prefetch={true}
                        href={pathToSegment}
                        className="text-sm font-normal text-navy-700 hover:underline text-muted-foreground hover:text-secondary-foreground"
                      >
                        {segment.replace(/-/g, " ").toLowerCase()}
                      </Link>
                    ) : (
                      <span className="text-sm cursor-default font-normal text-navy-700 text-muted-foreground">
                        {segment.replace(/-/g, " ").toLowerCase()}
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
          </div>
        </div>
        <div className="flex gap-2 items-center">
          <p className="shrink text-base sm:text-[33px] capitalize text-navy-700 text-secondary-foreground">
            <span className="font-bold capitalize">{displayTitle}</span>
          </p>
          {buttonLink && (
            <Link prefetch={true} href={buttonLink} className="flex-shrink-0">
              <Plus className="bg-gradient-to-r mt-1 from-[hsl(var(--accent))] to-[hsl(var(--primary))] h-8 w-8 p-2 rounded-full text-2xl text-[hsl(var(--primary-foreground))] transition-colors relative z-10 duration-300" />
            </Link>
          )}
        </div>
      </div>

      {/* Right side: user balance */}
      <div className="flex-shrink-0">
        {user?.id ? <UserBalance /> : <StaticUserBalance />}
      </div>
      <button
        onClick={toggleSidebar}
        className="p-2 rounded-lg hover:bg-muted/50 md:hidden"
      >
        <Menu className="h-6 w-6 text-foreground" />
      </button>
    </nav>
  );
};

export default TopHeader;
