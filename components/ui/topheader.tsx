"use client";
import { Plus } from "lucide-react";
import Link from "next/link";
import React from "react";
import { usePathname } from "next/navigation";
import UserBalance from "../UserBalance";
import StaticUserBalance from "./header/staticpricing";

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
  const pathSegments = pathname.split("/").filter((segment) => segment !== "");

  return (
    <nav className="sticky top-4 z-40 m-4 flex items-center justify-between rounded-xl bg-[hsl(var(--card)/0.5)] p-2 backdrop-blur-xl border border-[hsl(var(--border))] px-4 min-w-0">
      {/* Left side: breadcrumb and title */}
      <div className="flex flex-col flex-grow min-w-0 mr-4">
        {/* Breadcrumbs */}
        <div className="flex flex-wrap items-center space-x-2 overflow-hidden whitespace-nowrap min-w-0">
          {pathSegments.length > 0 ? (
            pathSegments.map((segment, index) => {
              const isLastSegment = index === pathSegments.length - 1;
              const pathToSegment = "/" + pathSegments.slice(0, index + 1).join("/");
              const isExcludedSegment = segment === "create";

              return (
                <React.Fragment key={index}>
                  {!isLastSegment && !isExcludedSegment ? (
                    <Link
                      prefetch={true}
                      href={pathToSegment}
                      className="text-sm font-normal text-[hsl(var(--foreground))] hover:underline hover:text-[hsl(var(--primary))] truncate"
                    >
                      {segment.replace(/-/g, " ").toLowerCase()}
                    </Link>
                  ) : (
                    <span className="text-sm cursor-default font-normal text-[hsl(var(--foreground))] truncate">
                      {segment.replace(/-/g, " ").toLowerCase()}
                    </span>
                  )}
                  {!isLastSegment && (
                    <span className="mx-1 cursor-default text-sm text-[hsl(var(--muted-foreground))] select-none">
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
              className="text-sm font-normal text-[hsl(var(--foreground))] hover:underline hover:text-[hsl(var(--primary))] truncate"
            >
              Home
            </Link>
          )}
        </div>

        {/* Title and button */}
        <div className="flex items-center gap-2 mt-1 min-w-0">
          <p className="shrink text-[33px] capitalize text-[hsl(var(--foreground))] truncate">
            <span className="font-bold capitalize truncate">
              {pathSegments.at(-1)?.replace(/-/g, " ") || "Home"}
            </span>
          </p>
          {buttonLink && (
            <Link prefetch={true} href={buttonLink} className="flex-shrink-0">
              <Plus className="bg-gradient-to-r mt-1 from-[hsl(var(--accent))] to-[hsl(var(--primary))] h-8 w-8 p-2 rounded-full text-2xl text-[hsl(var(--primary-foreground))] transition-colors relative z-10 duration-300" />
            </Link>
          )}
        </div>
      </div>

      {/* Right side: user balance */}
      <div className="flex-shrink-0 min-w-[150px] max-w-[250px]">
        {user?.id ? <UserBalance /> : <StaticUserBalance />}
      </div>
    </nav>
  );
};

export default TopHeader;