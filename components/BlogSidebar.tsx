"use client";
import React, { useState } from "react";
import { Newspaper, FolderSearch, FileSearch, BookOpenIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { usePathname } from "next/navigation";
import SearchBar from "./ui/searchbar";

const BlogSidebar = ({ className, onFilterChange = () => {} }: { className?: string, onFilterChange: (tag: string) => void }) => {
  const pathname = usePathname();
  const [selectedTags, setSelectedTags] = useState<string>("");

  const handleFilter = (tag: string) => {
    console.log("first",tag)
    setSelectedTags(tag);
    console.log("first set",tag)
    onFilterChange(tag); 
    console.log("first set",tag)

  };

  const [searchQuery, setSearchQuery] = useState<string>("");
  const [selectedMenu, setSelectedMenu] = useState("all");

  const handleSelectChange = (event) => {
    const selectedValue = event.target.value;
    setSelectedMenu(selectedValue);
    handleFilter(selectedValue === "all" ? "" : selectedValue); 
  };
  const menus = [
    { name: "All Blogs", id: 1, icon: Newspaper },
    { name: "research", id: 2, icon: FolderSearch },
    { name: "casestudy", id: 3, icon: FileSearch },
    { name: "learning", id: 4, icon: BookOpenIcon },
  ];
  const handleSearch = (query: string) => {
    setSearchQuery(query.toLowerCase());
  };

  return (
    <div className={cn(`pb-8 mr-4 ${className} ${pathname === "/blog" ? "block" : "hidden lg:block"}`)}>
    {/* <h1 className="text-xl hidden md:block mt-2 mb-1 font-semibold">
        Blog
      </h1>     */}
      {/* mobile */}
      <div className="md:hidden flex justify-center gap-3">
      <div className="w-full md:w-[50%] md:hidden">
              <SearchBar mainheader={false} onSearch={handleSearch} />
            </div>
        <select 
          value={selectedMenu}
          onChange={handleSelectChange}
          className="bg-transparent border border-white text-white py-2 px-4 rounded w-fit text-sm"
        >
          {menus.map((menu, i) => (
            <option className=" bg-indigo-800"
             key={menu.id} value={menu.name}>
              {menu.name}
            </option>
          ))}
        </select>
      </div>
    {/*  laptops */}
    <div className="hidden md:flex flex-col gap-4 relative">
      <h1 className="text-lg font-bold text-indigo-200 mx-4 mt-4">Read Blogs</h1>
      {menus.map((menu, i) => (
        <button
          key={menu.id}
          onClick={() => handleFilter(menu.name)}
          className={`mt-2 group flex items-center text-lg gap-3.5 p-2 hover:bg-indigo-900 rounded-md border-b border-cyan-500 shadow-lg shadow-indigo-900 ${
            selectedTags === menu.name ? "bg-indigo-900 text-white" : ""
          }`}
        >
          <div>{menu.icon && React.createElement(menu.icon, { size: "20" })}</div>
          <h2 style={{ transitionDelay: `${i + 3}00ms` }} className="whitespace-pre duration-500">
            {menu.name}
          </h2>
        </button>
      ))}
    </div>
  </div>
  );
};

export default BlogSidebar;



