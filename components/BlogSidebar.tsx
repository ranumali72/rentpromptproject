"use client";

import { cn } from "@/lib/utils";
import React, { useState } from "react";
import {
  TrendingUp,
  AlignLeft,
  PlusIcon,
  Heart,
  Building2,
  Computer,
  HeartPulse,
  X,
} from "lucide-react";
import SearchBar from "@/components/ui/searchbar";
import { usePathname } from "next/navigation";

const menus = [
  { name: "Trending", id: 1, link: "#", icon: TrendingUp },
  { name: "Latest", id: 2, link: "#", icon: PlusIcon },
  { name: "Most Liked", id: 3, link: "#", icon: Heart },
  { name: "Business", id: 4, link: "#", icon: Building2, margin: true },
  { name: "CS / IT", id: 5, link: "#", icon: Computer },
  { name: "Health", id: 6, link: "#", icon: HeartPulse },
];

const BlogSidebar = ({ className }:any) => {
  const pathname = usePathname();
  const [searchQuery, setSearchQuery] = useState("");
    const handleSearch = (query: string) => {
        setSearchQuery(query.toLowerCase());
      };

  return (
    <>
      <div
        className={cn(
          `pb-12 ${className} ${
            pathname === "/blog" ? "block " : " hidden lg:block"
          }`
        )}
      >
        <h1
          className={`text-xl mt-4 mb-2 font-semibold ${
            pathname === "/blog" ? "block lg:hidden" : ""
          } `}
        >
          Blog
        </h1>

        <div
          className={`flex flex-col gap-4 relative`}
        >
          <div className={`lg:block ${
            pathname === "/blog" ? "hidden" : ""
          }`}>
          <SearchBar mainheader={false} onSearch={handleSearch} />
          </div>
          {menus?.map((menu, i) => (
            <a
              href={menu?.link}
              key={menu.id}
              className={` ${
                menu?.margin && "mt-5"
              } group flex items-center text-lg gap-3.5 p-2 hover:bg-indigo-900 rounded-md`}
            >
              <div>{React.createElement(menu?.icon, { size: "20" })}</div>
              <h2
                style={{
                  transitionDelay: `${i + 3}00ms`,
                }}
                className={`whitespace-pre duration-500`}
              >
                {menu?.name}
              </h2>
            </a>
          ))}
        </div>
      </div>
    </>
  );
};

export default BlogSidebar;
