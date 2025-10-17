"use client";
import React, { useState, useEffect, useRef } from "react";
import { debounce } from "lodash";
import dynamic from "next/dynamic";
import { Loader2, SlidersHorizontal, Sparkles } from "lucide-react";
import GlobalCard from "@/app/card";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import FilterComponent, {
  type FilterSection,
} from "@/components/ui/filterComponent";

const BlogSidebar = dynamic(() => import("@/components/BlogSidebar"), {
  ssr: false,
});
const SearchBar = dynamic(() => import("@/components/ui/searchbar"), {
  ssr: false,
});

type Tags =
  | "Research"
  | "Casestudy"
  | "Learning"
  | "Development"
  | "All Blogs"
  | "";

const BlogChild = () => {
  const [blogs, setBlogs] = useState<any[]>([]);
  const [filteredBlogs, setFilteredBlogs] = useState<any[]>([]);
  const [selectedTags, setSelectedTags] = useState<Tags>("");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [initialLoading, setInitialLoading] = useState(true); // NEW: For first load
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState<number>(1);
  const [hasMore, setHasMore] = useState(true);
  const [isFetching, setIsFetching] = useState(false);
  const observerRef = useRef<IntersectionObserver | null>(null);

  // Marketplace-style filter states
  const [showFilters, setShowFilters] = useState(false);
  const [showMobileFilters, setShowMobileFilters] = useState(false);
  const [sortingString, setSortingString] = useState("");
  const [readingTimeFilter, setReadingTimeFilter] = useState("");
  const [filters, setFilters] = useState<FilterSection[]>([
    {
      title: "Sort By",
      key: "Sort By",
      options: [
        { label: "All", value: "all", checked: true },
        { label: "Featured", value: "isFeatured", checked: false },
        { label: "Most Popular", value: "likes", checked: false },
        { label: "Latest", value: "createdAt", checked: false },
      ],
    },
    {
      title: "Blog Categories",
      key: "Blog Categories",
      options: [
        { label: "All", value: "all", checked: true },
        { label: "Research", value: "Research", checked: false },
        { label: "Case Study", value: "Casestudy", checked: false },
        { label: "Learning", value: "Learning", checked: false },
        { label: "Development", value: "Development", checked: false },
      ],
    },
    {
      title: "Reading Time",
      key: "Reading Time",
      options: [
        { label: "All", value: "all", checked: true },
        { label: "Quick Read (< 5 min)", value: "quick", checked: false },
        { label: "Medium Read (5-10 min)", value: "medium", checked: false },
        { label: "Long Read (> 10 min)", value: "long", checked: false },
      ],
    },
  ]);

  const fetchBlogs = async () => {
    if (isFetching || !hasMore) return;

    setIsFetching(true);

    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/blogs/getAllBlogs?page=${page}&limit=10`
      );
      if (!response.ok) throw new Error("Failed to load blogs");

      const data = await response.json();

      if (data.data.length === 0) {
        setHasMore(false);
      } else {
        // Remove duplicates when adding new blogs
        setBlogs((prev) => {
          const combined = [...prev, ...data.data];
          const unique = combined.filter(
            (blog, index, self) =>
              index === self.findIndex((b) => b.id === blog.id)
          );
          return unique;
        });
        // Don't directly update filteredBlogs here - let the useEffect handle filtering

        if (data.data.length < 10) {
          setHasMore(false);
        }
      }
    } catch (err) {
      setError("Failed to load blogs");
    } finally {
      setInitialLoading(false); // CHANGED: Set initial loading to false
      setIsFetching(false);
    }
  };

  useEffect(() => {
    fetchBlogs();
  }, [page]);

  useEffect(() => {
    let filtered = blogs;

    // Apply tag/category filter
    if (selectedTags && selectedTags !== "All Blogs") {
      filtered = filtered.filter((blog) => {
        if (typeof blog.tags === "string") {
          return blog.tags.toLowerCase().includes(selectedTags.toLowerCase());
        }
        return false;
      });
    }

    // Apply search filter
    if (searchQuery) {
      const lowerCaseQuery = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (blog) =>
          blog.title.toLowerCase().includes(lowerCaseQuery) ||
          blog.content.toLowerCase().includes(lowerCaseQuery)
      );
    }

    // Apply reading time filter
    if (readingTimeFilter && readingTimeFilter !== "all") {
      filtered = filtered.filter((blog) => {
        const readingTime = parseInt(blog.time) || 0;
        let matches = false;
        switch (readingTimeFilter) {
          case "quick":
            matches = readingTime < 5;
            break;
          case "medium":
            matches = readingTime >= 5 && readingTime <= 10;
            break;
          case "long":
            matches = readingTime > 10;
            break;
          default:
            matches = true;
        }
        return matches;
      });
    }

    // Apply featured filter (this should be a filter, not just sorting)
    if (sortingString === "isFeatured") {
      filtered = filtered.filter((blog) => {
        return blog.isFeatured === true;
      });
    }

    // Apply sorting (likes, createdAt) - these are actual sorting, not filtering
    if (sortingString && sortingString !== "isFeatured") {
      filtered = [...filtered].sort((a, b) => {
        switch (sortingString) {
          case "likes":
            return (b.likes || 0) - (a.likes || 0);
          case "createdAt":
            const dateA = new Date(a.createdAt).getTime();
            const dateB = new Date(b.createdAt).getTime();
            return dateB - dateA; // Latest first (descending order)
          default:
            return 0;
        }
      });
    }

    // Remove duplicates based on blog ID
    const uniqueFiltered = filtered.filter(
      (blog, index, self) => index === self.findIndex((b) => b.id === blog.id)
    );

    setFilteredBlogs(uniqueFiltered);
  }, [selectedTags, searchQuery, blogs, sortingString, readingTimeFilter]);

  const handleFilter = (tag: Tags) => {
    setSelectedTags(tag);
  };

  const handleSearch = debounce((query: string) => {
    setSearchQuery(query);
  }, 300);

  // Marketplace-style filter handlers
  const handleClearFilters = () => {
    setFilters((prevFilters) =>
      prevFilters.map((section) => ({
        ...section,
        options: section.options.map((option) => ({
          ...option,
          checked: option.value === "all",
        })),
      }))
    );
    setSelectedTags("");
    setSortingString("");
    setReadingTimeFilter("");
  };

  const handleOptionChange = (
    sectionTitle: string,
    optionValue: string,
    checked: boolean
  ) => {
    setFilters((prevFilters) =>
      prevFilters.map((section) => {
        if (section.title === sectionTitle) {
          return {
            ...section,
            options: section.options.map((option) => ({
              ...option,
              checked: option.value === optionValue,
            })),
          };
        }
        return section;
      })
    );

    // Handle specific filter logic
    if (sectionTitle === "Blog Categories") {
      if (optionValue !== "all") {
        console.log("Setting selectedTags to:", optionValue);
        setSelectedTags(optionValue as Tags);
      } else {
        console.log("Clearing selectedTags");
        setSelectedTags("");
      }
    } else if (sectionTitle === "Sort By") {
      setSortingString(optionValue === "all" ? "" : optionValue);
    } else if (sectionTitle === "Reading Time") {
      if (optionValue !== "all") {
        console.log("Setting reading time filter to:", optionValue);
        setReadingTimeFilter(optionValue);
      } else {
        console.log("Clearing reading time filter");
        setReadingTimeFilter("");
      }
    }
  };

  // Sort dropdown label
  const sortLabel = () => {
    switch (sortingString) {
      case "isFeatured":
        return "Featured";
      case "createdAt":
        return "Latest";
      default:
        return "Most relevant";
    }
  };

  useEffect(() => {
    if (!hasMore || isFetching) return;

    if (observerRef.current) observerRef.current.disconnect();

    observerRef.current = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasMore && !isFetching) {
          setPage((prev) => prev + 1);
        }
      },
      { threshold: 1.0 }
    );

    const target = document.querySelector("#load-more-trigger");
    if (target) observerRef.current.observe(target);

    return () => observerRef.current?.disconnect();
  }, [hasMore, isFetching]);

  if (error) {
    return <div className="text-destructive">Error: {error}</div>;
  }

  const SkeletonCard = () => (
    <div className="rounded-2xl border border-border/50 bg-card/50 overflow-hidden relative">
      {/* Shimmer effect overlay */}
      <div className="absolute inset-0 -translate-x-full animate-[shimmer_2s_infinite] bg-gradient-to-r from-transparent via-white/10 to-transparent" />

      {/* Image skeleton */}
      <div className="w-full h-48 bg-muted/20 animate-pulse" />

      {/* Content skeleton */}
      <div className="p-4 space-y-3">
        {/* Category badge */}
        <div className="w-20 h-5 bg-muted/30 rounded-full animate-pulse" />

        {/* Title */}
        <div className="space-y-2">
          <div className="h-5 bg-muted/30 rounded w-3/4 animate-pulse" />
          <div className="h-5 bg-muted/30 rounded w-1/2 animate-pulse" />
        </div>

        {/* Description */}
        <div className="space-y-2 pt-2">
          <div className="h-3 bg-muted/20 rounded w-full animate-pulse" />
          <div className="h-3 bg-muted/20 rounded w-full animate-pulse" />
          <div className="h-3 bg-muted/20 rounded w-2/3 animate-pulse" />
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between pt-3">
          <div className="h-4 bg-muted/30 rounded w-24 animate-pulse" />
          <div className="h-8 w-16 bg-muted/30 rounded-md animate-pulse" />
        </div>
      </div>
    </div>
  );

  return (
    <div className="w-full mx-auto flex min-h-screen px-8 sm:px-4 md:px-6 lg:px-8">
      {/* Filters Overlay for desktop */}
      {showFilters && (
        <div className="fixed left-0 z-[60] hidden lg:block top-28">
          <div className="bg-sidebar shadow-xl rounded-md h-[calc(100vh-7rem)] overflow-y-auto p-3 no-scrollbar w-56">
            <FilterComponent
              sections={filters}
              onClearFilters={handleClearFilters}
              onOptionChange={handleOptionChange}
              displayProducts={false}
              onToggleDisplay={() => {}}
              showDirectly={true}
              onClose={() => setShowFilters(false)}
            />
          </div>
        </div>
      )}

      {/* Mobile Filters Overlay */}
      {showMobileFilters && (
        <div className="fixed inset-0 z-[60] block lg:hidden bg-black bg-opacity-50">
          <div className="absolute top-4 left-4 right-4 bottom-4 bg-sidebar shadow-xl rounded-md overflow-y-auto p-3">
            <FilterComponent
              sections={filters}
              onClearFilters={handleClearFilters}
              onOptionChange={handleOptionChange}
              displayProducts={false}
              onToggleDisplay={() => {}}
              showDirectly={true}
              onClose={() => setShowMobileFilters(false)}
            />
          </div>
        </div>
      )}

      <main className="flex-1">
        {/* Toolbar: All Filters and Sort dropdown */}
        <div className="w-full flex items-center justify-between py-2">
          <div className="flex items-center gap-2">
            <Button
              variant="secondaryContrast"
              className="flex items-center gap-2"
              onClick={() => {
                setShowMobileFilters((s) => !s);
                setShowFilters((s) => !s);
              }}
            >
              <SlidersHorizontal className="h-4 w-4" />
              All Filters
            </Button>
          </div>

          {/* Sort dropdown */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="secondaryContrast"
                className="flex items-center gap-2"
              >
                <Sparkles className="h-4 w-4" /> {sortLabel()}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-44">
              <DropdownMenuLabel>Sort by</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={() => {
                  setSortingString("");
                  setFilters((prev) =>
                    prev.map((section) =>
                      section.title === "Sort By"
                        ? {
                            ...section,
                            options: section.options.map((opt) => ({
                              ...opt,
                              checked: opt.value === "all",
                            })),
                          }
                        : section
                    )
                  );
                }}
              >
                Most relevant
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => {
                  setSortingString("isFeatured");
                  setFilters((prev) =>
                    prev.map((section) =>
                      section.title === "Sort By"
                        ? {
                            ...section,
                            options: section.options.map((opt) => ({
                              ...opt,
                              checked: opt.value === "isFeatured",
                            })),
                          }
                        : section
                    )
                  );
                }}
              >
                Featured
              </DropdownMenuItem>
              {/* <DropdownMenuItem onClick={() => {
                setSortingString("likes");
                setFilters(prev => prev.map(section =>
                  section.title === "Sort By"
                    ? { ...section, options: section.options.map(opt => ({ ...opt, checked: opt.value === "likes" })) }
                    : section
                ));
              }}>Most liked</DropdownMenuItem> */}
              <DropdownMenuItem
                onClick={() => {
                  setSortingString("createdAt");
                  setFilters((prev) =>
                    prev.map((section) =>
                      section.title === "Sort By"
                        ? {
                            ...section,
                            options: section.options.map((opt) => ({
                              ...opt,
                              checked: opt.value === "createdAt",
                            })),
                          }
                        : section
                    )
                  );
                }}
              >
                Latest
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {/* MAIN CONTENT AREA - FIXED LOGIC */}
        {initialLoading ? (
          // Show loader on initial load
          <div className="grid grid-cols-1 gap-x-3 gap-y-6 sm:grid-cols-2 sm:gap-x-6 sm:gap-y-8 lg:mx-0 xl:grid-cols-4 lg:grid-cols-3 md:grid-cols-2 h-fit w-full px-6 sm:px-0">
            {Array.from({ length: 8 }).map((_, index) => (
              <SkeletonCard key={index} />
            ))}
          </div>
        ) : filteredBlogs.length > 0 ? (
          // Show blogs when available
          <div className="grid grid-cols-1  gap-y-6 sm-gap-y-2 sm:grid-cols-2 sm:gap-x-6 sm:gap-y-2 lg:mx-0 xl:grid-cols-4 lg:grid-cols-3 md:grid-cols-2 h-fit w-full sm:px-0 px-0">
            {" "}
            {filteredBlogs.map((blog, index) => (
              <GlobalCard
                key={blog.id}
                id={blog.id}
                showCostInfo={false}
                name={blog.title}
                description={blog.content.substring(0, 250) + "..."}
                isBlog={true}
                images={blog.images}
                isFeatured={blog.isFeatured}
                href={`/blog/${blog.slug}`}
                createdAt={blog.createdAt}
                time={blog.time}
                tags={blog.tags?.split(",").map((tag) => tag.trim())}
                category={blog.tags?.split(",")[0]}
                customButtonText="Read"
              />
            ))}
          </div>
        ) : (
          // Show "not found" only when initial load is done and no blogs match filters
          <div className="text-center py-24 text-muted-foreground">
            {blogs.length === 0
              ? "No blogs available"
              : "No blogs match your filters"}
          </div>
        )}

        {/* Pagination loader - only show when fetching more pages */}
        {isFetching && !initialLoading && (
          <div className="flex justify-center items-center mt-5">
            <Loader2 className="h-8 w-8 spin-animation font-normal text-primary" />
          </div>
        )}

        {!hasMore && !isFetching && filteredBlogs.length > 0 && (
          <div className="text-center py-4 text-muted-foreground">
            No more blogs
          </div>
        )}
        <div id="load-more-trigger" className="h-10"></div>
      </main>
    </div>
  );
};

export default BlogChild;
