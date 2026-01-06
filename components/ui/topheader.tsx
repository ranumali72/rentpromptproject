"use client";
import { Menu, Plus } from "lucide-react";
import Link from "next/link";
import React, { useMemo } from "react";
import { usePathname } from "next/navigation";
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

const TopHeader: React.FC<TopHeaderProps> = ({
  buttonName,
  buttonLink,
  title,
  user,
}) => {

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
<nav className="sticky top-0 z-40 m-4 flex flex-row flex-wrap items-center justify-between rounded-xl p-2 backdrop-blur-xl bg-muted-foreground/20 px-3 sm:px-4 md:top-4"> 
      <div>
        <div className="flex flex-col md:flex-row md:items-center gap-2 md:gap-3 min-w-0">
          <div className="flex flex-wrap items-center text-sm text-muted-foreground">
            {pathSegments.length > 0 ? (
              pathSegments.map((segment, index) => {
                const isLastSegment = index === pathSegments.length - 1;
                const pathToSegment =
                  "/" + pathSegments.slice(0, index + 1).join("/");
                const isExcludedSegment = segment === "create";

                if (segment === 'view') return null;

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
                      <span className="text-sm cursor-default font-medium text-foreground">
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
          
          {buttonLink && (
            <Link 
              prefetch={true} 
              href={buttonLink} 
              className="flex items-center gap-1 bg-primary text-primary-foreground hover:bg-primary/80 px-3 py-1.5 rounded-full transition-colors duration-300 w-fit"
            >
              <span className="font-medium text-sm">Create</span>
              <Plus className="h-4 w-4" />
            </Link>
          )}
        </div>

      </div>

      {/* Right side: user balance */}
      <div className="flex-shrink-0">
        {user?.id ? <UserBalance /> : <StaticUserBalance />}
      </div>
      
    </nav>
  );
};

export default TopHeader;
