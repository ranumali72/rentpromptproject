// BlogSidebar component
"use client";
import React, { useState } from "react";
import {  Building2, Newspaper, FolderSearch , FileSearch, BookOpenIcon, ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { usePathname } from "next/navigation";
import SearchBar from "@/components/ui/searchbar";
import e from "express";

const menus = [
  { name: "All Blogs", id: 1, icon: Newspaper }, // Add All Blogs button
  { name: "research", id: 2, icon: FolderSearch },
  { name: "casestudy", id: 3, icon: FileSearch },
  { name: "learning", id: 4, icon: BookOpenIcon},
  // { name: "career", id: 4, icon:  ArrowUpRight},
];
const BlogSidebar = ({ className, onFilterChange, blogs }: any) => {
  const pathname = usePathname();
  const [selectedTags, setSelectedTags] = useState<string>("");
  const [searchQuery, setSearchQuery] = useState<string>("");

  const handleFilter = (Tags: string) => {
    setSelectedTags(Tags);
    onFilterChange(Tags); // Pass the selected tag to the parent component
  };

  // Search filter function
  const handleSearch = (query: string) => {
    setSearchQuery(query.toLowerCase());
  };

  return (
    <div className={cn(`pb-12 ${className} ${pathname === "/blog" ? "block " : " hidden lg:block"}`)}>
      <h1 className={`text-xl mt-4 mb-2 font-semibold ${pathname === "/blog" ? "block lg:hidden" : ""} `}>Blog</h1>
      <div className={`flex flex-col gap-4 relative`}>
      <h1 className="text-lg font-bold text-indigo-200 mx-4 mt-4"> Read Blogs </h1> 
        {/* <div className={`lg:block ${pathname === "/blog" ? "hidden" : ""}`}>
          <SearchBar mainheader={false} onSearch={handleSearch} />
        </div> */}
        {menus.map((menu, i) => (
          <button
            key={menu.id}
            onClick={() => handleFilter(menu.name)}
            className={`${"mt-2"} group flex items-center text-lg gap-3.5 p-2 hover:bg-indigo-900 rounded-md border-b border-cyan-500
            shadow-lg shadow-indigo-900 ${
              selectedTags === menu.name ? "bg-indigo-900 text-white" : ""
            }`}
          >
            <div>{menu.icon && React.createElement(menu?.icon, { size: "20" })}</div>
            <h2 style={{ transitionDelay: `${i + 3}00ms` }} className={`whitespace-pre duration-500`}>
              {menu?.name}
            </h2>
          </button>
        ))}
      </div>
    </div>
  );
};

export default BlogSidebar;
