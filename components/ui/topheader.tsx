"use client";
import { Plus } from "lucide-react";
import Link from "next/link";
import React, { useMemo } from "react";
import { usePathname } from "next/navigation";
import dynamic from "next/dynamic";

import UserBalance from "../UserBalance";
import StaticUserBalance from "./header/staticpricing";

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

// Memoized breadcrumb item component
const BreadcrumbItem = React.memo<{
  segment: string;
  pathToSegment: string;
  isLastSegment: boolean;
  isExcludedSegment: boolean;
}>(({ segment, pathToSegment, isLastSegment, isExcludedSegment }) => {
  const displayText = segment.replace(/-/g, " ").toLowerCase();
  
  return (
    <React.Fragment>
      {!isLastSegment && !isExcludedSegment ? (
        <Link 
          prefetch={false} // Disable prefetch for breadcrumbs to reduce network requests
          href={pathToSegment}
          className="text-sm font-normal text-navy-700 hover:underline dark:text-white dark:hover:text-white"
        >
          {displayText}
        </Link>
      ) : (
        <span className="text-sm cursor-default font-normal text-navy-700 dark:text-white">
          {displayText}
        </span>
      )}
      {!isLastSegment && (
        <span className="mx-1 cursor-default text-sm text-navy-700 hover:text-navy-700 dark:text-white">
          /
        </span>
      )}
    </React.Fragment>
  );
});

BreadcrumbItem.displayName = "BreadcrumbItem";

const TopHeader: React.FC<TopHeaderProps> = ({
  buttonName,
  buttonLink,
  title,
  user,
}) => {
  const pathname = usePathname();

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
        key: `${segment}-${index}`
      };
    });
    
    return {
      pathSegments: segments,
      lastSegment: last,
      breadcrumbItems: items
    };
  }, [pathname]);

  // Memoize the title display
  const displayTitle = useMemo(() => {
    return lastSegment?.replace(/-/g, " ") || "Home";
  }, [lastSegment]);

  return (
    <nav className="sticky top-4 z-40 m-4 flex flex-row flex-wrap items-center justify-between rounded-xl bg-white/10 p-2 backdrop-blur-xl dark:bg-[#0b14374d] px-4">
      <div>
        <div className="h-6 w-[224px] pt-1">
          {pathSegments.length > 0 ? (
            breadcrumbItems.map((item) => (
              <BreadcrumbItem
                key={item.key}
                segment={item.segment}
                pathToSegment={item.pathToSegment}
                isLastSegment={item.isLastSegment}
                isExcludedSegment={item.isExcludedSegment}
              />
            ))
          ) : (
            <Link
              prefetch={false}
              href="/"
              className="text-sm font-normal text-navy-700 hover:underline dark:text-white dark:hover:text-white"
            >
              Home
            </Link>
          )}
        </div>
        <div className="flex gap-2 items-center">
          <p className="shrink text-[33px] capitalize text-navy-700 dark:text-white">
            <span className="font-bold capitalize">
              {displayTitle}
            </span>
          </p>
          {buttonLink && (
            <Link prefetch={true} href={buttonLink}>
              <Plus className="bg-gradient-to-r mt-1 from-amber-500 to-pink-500 h-8 w-8 p-2 rounded-full text-2xl text-white group-hover:text-dash transition-colors relative z-10 duration-300" />
            </Link>
          )}
        </div>
      </div>

      {/* Balance Component */}
      <div className="flex">
        {user?.id ? (
          <UserBalance />
        ) : (
          <StaticUserBalance />
        )}
      </div>
    </nav>
  );
};

export default React.memo(TopHeader);