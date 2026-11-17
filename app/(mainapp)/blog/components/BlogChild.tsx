"use client";
import React, { useState, useEffect, useRef } from "react";
import { debounce } from "lodash";
import dynamic from "next/dynamic";
import { SlidersHorizontal, Sparkles, X } from "lucide-react";
import { cn } from "@/lib/utils";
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

// One grid class for the skeleton, the initial-loading grid and the loaded list so
// the layout doesn't shift when cards arrive. Compact 16px gap (12px across on mobile).
const BLOG_GRID_CLASS =
  "grid h-fit w-full grid-cols-1 gap-x-3 gap-y-4 px-0 mt-2 sm:mt-6 sm:grid-cols-2 sm:gap-4 md:grid-cols-2 lg:mx-0 lg:grid-cols-3 xl:grid-cols-4";

// Single blog card skeleton — used both by BlogChild's `initialLoading` grid and
// by the page-level Suspense fallbacks (BlogListSkeleton/BlogHeroSkeleton below),
// so there is only ONE skeleton design and no flash between two of them.
export const SkeletonCard = () => (
  // Each block gets the app-wide placeholder sweep from globals.css.
  <div className="rounded-2xl border border-border/50 bg-card/50 overflow-hidden relative">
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

// Hero widget skeleton — mirrors <DynamicSquareBackground /> (landingWiget): a
// tall rounded card with a left-aligned title, badge, description lines and two
// buttons. Used as the page's hero Suspense fallback (which had only a gray box).
export const BlogHeroSkeleton = () => (
  <div className="relative flex w-full flex-col justify-center gap-8 overflow-hidden rounded-xl md:px-12 mt-20 min-h-[16rem] shadow-sm h-full bg-card/20 backdrop-blur-sm px-3">
    {/* Shimmer overlay */}
    <div className="absolute inset-0 -translate-x-full animate-[shimmer_2s_infinite] bg-gradient-to-r from-transparent via-white/10 to-transparent z-10" />

    <div className="flex items-center z-20 py-6 h-full">
      <div className="z-20 w-full md:w-1/2 h-full px-0 sm:px-10 md:px-0">
        <div className="space-y-3 sm:px-4 md:px-0">
          {/* Title + badge row */}
          <div className="flex items-center gap-2 flex-wrap">
            <div className="h-8 w-3/4 bg-muted/30 rounded animate-pulse" />
            <div className="h-6 w-16 bg-muted/30 rounded-full animate-pulse" />
          </div>

          {/* Description lines */}
          <div className="space-y-2 pt-1">
            <div className="h-4 w-full bg-muted/20 rounded animate-pulse" />
            <div className="h-4 w-5/6 bg-muted/20 rounded animate-pulse" />
          </div>
        </div>

        {/* Buttons */}
        <div className="flex gap-3 mt-6 sm:px-4 md:px-0">
          <div className="h-10 w-32 bg-muted/30 rounded-md animate-pulse" />
          <div className="h-10 w-32 bg-muted/30 rounded-md animate-pulse" />
        </div>
      </div>
    </div>
  </div>
);

// Blog list skeleton — mirrors BlogChild's toolbar + 8-card grid, reusing the
// SAME SkeletonCard so the Suspense fallback and BlogChild look identical.
export const BlogListSkeleton = () => (
  <div className="w-full mx-auto flex min-h-screen px-0 sm:px-4 md:px-6 lg:px-8">
    <main className="flex-1">
      {/* Toolbar */}
      <div className="w-full flex items-center justify-between py-2">
        <div className="h-10 w-28 bg-muted/30 rounded-md animate-pulse" />
        <div className="h-10 w-36 bg-muted/30 rounded-md animate-pulse" />
      </div>

      {/* Card grid — same layout as BlogChild's initialLoading grid */}
      <div className={BLOG_GRID_CLASS}>
        {Array.from({ length: 8 }).map((_, index) => (
          <SkeletonCard key={index} />
        ))}
      </div>
    </main>
  </div>
);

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

const FALLBACK_THUMBNAIL = `${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/placeholder-09.webp`;

const BlogChild = () => {
  const [blogs, setBlogs] = useState<any[]>([]);
  const [selectedTags, setSelectedTags] = useState<Tags>("");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [initialLoading, setInitialLoading] = useState(true); // NEW: For first load
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState<number>(1);
  const [hasMore, setHasMore] = useState(true);
  const [isFetching, setIsFetching] = useState(false);
  const [abstractThumbnails, setAbstractThumbnails] = useState<string[]>([]);
  const observerRef = useRef<IntersectionObserver | null>(null);

  // Marketplace-style filter states
  const [showFilters, setShowFilters] = useState(false);
  const [showMobileFilters, setShowMobileFilters] = useState(false);
  const [overlayTop, setOverlayTop] = useState(64);
  const [sortingString, setSortingString] = useState("");
  const [readingTimeFilter, setReadingTimeFilter] = useState("");
  const [filters, setFilters] = useState<FilterSection[]>([
    {
      title: "Sort By",
      key: "Sort By",
      options: [
        { label: "All", value: "all", checked: true },
        { label: "Featured", value: "isFeatured", checked: false },
        { label: "Most liked", value: "likes", checked: false },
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
        { label: "Explore Rentprompts", value: "explore rentprompts", checked: false },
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

  // Build query string for API
  const buildQueryString = () => {
    const params = new URLSearchParams();
    params.append("page", page.toString());
    params.append("limit", "10");

    if (searchQuery) params.append("search", searchQuery);
    if (selectedTags && selectedTags !== "All Blogs")
      params.append("category", selectedTags);
    if (readingTimeFilter && readingTimeFilter !== "all")
      params.append("readingTime", readingTimeFilter);
    if (sortingString && sortingString !== "all") {
      if (sortingString === "isFeatured") {
        params.append("featured", "true");
      } else {
        params.append("sortBy", sortingString);
      }
    }

    return params.toString();
  };

  const fetchBlogs = async (resetBlogs = false) => {
    if (isFetching || (!hasMore && !resetBlogs)) return;

    setIsFetching(true);

    try {
      const queryString = buildQueryString();
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/blogs/getAllBlogs?${queryString}`,
        {
          credentials: "include",
        }
      );

      if (!response.ok) throw new Error("Failed to load blogs");

      const data = await response.json();

      if (resetBlogs) {
        // When filters change, reset the blog list
        setBlogs(data.data);
        setHasMore(data.pagination?.hasNextPage ?? false);
      } else {
        // For pagination, append new blogs
        if (data.data.length === 0) {
          setHasMore(false);
        } else {
          setBlogs((prev) => {
            const combined = [...prev, ...data.data];
            // Remove duplicates
            const unique = combined.filter(
              (blog, index, self) =>
                index === self.findIndex((b) => b.id === blog.id)
            );
            return unique;
          });
          setHasMore(data.pagination?.hasNextPage ?? false);
        }
      }
    } catch (err) {
      setError("Failed to load blogs");
      console.error(err);
    } finally {
      setInitialLoading(false);
      setIsFetching(false);
    }
  };

  // Fetch abstract thumbnails from Media collection (once on mount)
  useEffect(() => {
    const fetchThumbnails = async () => {
      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/media/getBlogThumbnails`
        );
        if (!res.ok) return;
        const data = await res.json();
        const thumbs: string[] = (data?.thumbnails ?? [])
          .map((t: any) => t?.url)
          .filter(Boolean);
        if (thumbs.length > 0) setAbstractThumbnails(thumbs);
      } catch {
        // silently ignore — fallback image will be used
      }
    };
    fetchThumbnails();
  }, []);

  // Track the real navbar height so the filter overlays sit flush against it
  // instead of a hardcoded, easily-stale offset.
  useEffect(() => {
    let ticking = false;

    const updateOverlayTop = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          const headerElement = document.querySelector("header");
          const nextTop =
            headerElement instanceof HTMLElement
              ? headerElement.getBoundingClientRect().bottom
              : 64;

          setOverlayTop((previousTop) =>
            Math.abs(previousTop - nextTop) > 1 ? nextTop : previousTop
          );
          ticking = false;
        });
        ticking = true;
      }
    };

    updateOverlayTop();

    window.addEventListener("scroll", updateOverlayTop, { passive: true });
    window.addEventListener("resize", updateOverlayTop);

    return () => {
      window.removeEventListener("scroll", updateOverlayTop);
      window.removeEventListener("resize", updateOverlayTop);
    };
  }, []);

  // Helper: get rotating abstract thumbnail for a blog card by index
  const getAbstractThumbnail = (index: number): string => {
    if (abstractThumbnails.length === 0) return FALLBACK_THUMBNAIL;
    return abstractThumbnails[index % abstractThumbnails.length];
  };

  // Helper: priority → blog's own image → abstract thumbnail → fallback
  // getAllBlogs returns images as flat { url } objects; nested { image: { url } } is also supported.
  const getBlogCardImage = (blog: any, index: number): string => {
    const img = blog?.images?.[0];
    const ownImage = img?.image?.url ?? img?.url ?? null;
    if (ownImage) return ownImage;
    return getAbstractThumbnail(index);
  };

  // Ref to track the previous filter states
  const prevFiltersRef = useRef({
    selectedTags,
    searchQuery,
    sortingString,
    readingTimeFilter,
  });

  // Consolidated effect for page and filter changes
  useEffect(() => {
    const prev = prevFiltersRef.current;
    const filtersChanged =
      prev.selectedTags !== selectedTags ||
      prev.searchQuery !== searchQuery ||
      prev.sortingString !== sortingString ||
      prev.readingTimeFilter !== readingTimeFilter;

    // Update ref with current states
    prevFiltersRef.current = {
      selectedTags,
      searchQuery,
      sortingString,
      readingTimeFilter,
    };

    if (filtersChanged) {
      if (page !== 1) {
        // Changing page will automatically trigger this effect again,
        // so we only update the page and let the next run handle fetching.
        setPage(1);
        setHasMore(true);
      } else {
        // If we are already on page 1, fetch with reset directly.
        fetchBlogs(true);
      }
    } else {
      // Triggered by mount or page change; reset list only if page is 1
      fetchBlogs(page === 1);
    }
  }, [page, selectedTags, searchQuery, sortingString, readingTimeFilter]);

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
      setSelectedTags(optionValue === "all" ? "" : (optionValue as Tags));
    } else if (sectionTitle === "Sort By") {
      setSortingString(optionValue === "all" ? "" : optionValue);
    } else if (sectionTitle === "Reading Time") {
      setReadingTimeFilter(optionValue === "all" ? "" : optionValue);
    }
  };

  // Sort dropdown label
  const sortLabel = () => {
    switch (sortingString) {
      case "isFeatured":
        return "Featured";
      case "likes":
        return "Most liked";
      case "createdAt":
        return "Latest";
      default:
        return "Most relevant";
    }
  };

  const formatTag = (tag: string) =>
  tag
    .toLowerCase()
    .replace(/[_-]+/g, " ")
    .replace(/\b\w/g, char => char.toUpperCase());



  useEffect(() => {
    if (!hasMore || isFetching) return;

    if (observerRef.current) observerRef.current.disconnect();

    observerRef.current = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasMore && !isFetching) {
          setPage((prev) => prev + 1);
        }
      },
      // Start the next page ~800px before the reader reaches the end, so the new cards are
      // usually in place before they get there (it used to wait for the trigger to be
      // fully on screen — i.e. for the reader to hit the bottom and see the footer).
      { rootMargin: "0px 0px 800px 0px" }
    );

    const target = document.querySelector("#load-more-trigger");
    if (target) observerRef.current.observe(target);

    return () => observerRef.current?.disconnect();
  }, [hasMore, isFetching]);

  if (error) {
    return <div className="text-destructive">Error: {error}</div>;
  }

  return (
    <div className="w-full mx-auto flex min-h-screen px-0 sm:px-4 md:px-6 lg:px-8">
      {/* Filters Overlay for desktop */}
      {showFilters && (
        <div
          className="fixed left-0 z-[60] hidden lg:block"
          style={{ top: `${overlayTop}px` }}
        >
          <div
            className="bg-sidebar shadow-xl rounded-md overflow-y-auto p-3 no-scrollbar w-56"
            style={{ height: `calc(100vh - ${overlayTop}px)` }}
          >
            <div className="flex items-center justify-between mb-2 pb-2 border-b border-border/40">
              <span className="text-xs font-bold tracking-widest text-foreground/90 uppercase">
                Filters
              </span>
              <button
                onClick={() => setShowFilters(false)}
                className="p-1.5 rounded-full hover:bg-foreground/5 text-foreground/60 transition-colors"
                aria-label="Close filters"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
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
        <div
          className="fixed inset-0 z-[60] block lg:hidden bg-black/50"
          onClick={() => setShowMobileFilters(false)}
        >
          <div
            className="fixed left-0 bottom-0 w-1/2 min-w-[240px] bg-sidebar shadow-xl overflow-y-auto animate-in slide-in-from-left duration-300 ease-out"
            style={{ top: `${overlayTop}px` }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between p-3 border-b border-border/40">
              <span className="text-xs font-bold tracking-widest text-foreground/90 uppercase">
                Filters
              </span>
              <button
                onClick={() => setShowMobileFilters(false)}
                className="p-1.5 rounded-full hover:bg-foreground/5 text-foreground/60 transition-colors"
                aria-label="Close filters"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="p-3">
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
              <DropdownMenuItem
                onClick={() => {
                  setSortingString("likes");
                  setFilters((prev) =>
                    prev.map((section) =>
                      section.title === "Sort By"
                        ? {
                            ...section,
                            options: section.options.map((opt) => ({
                              ...opt,
                              checked: opt.value === "likes",
                            })),
                          }
                        : section
                    )
                  );
                }}
              >
                Most liked
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {/* MAIN CONTENT AREA - FIXED LOGIC */}
        {initialLoading ? (
          // Show loader on initial load
          <div className={BLOG_GRID_CLASS}>
            {Array.from({ length: 8 }).map((_, index) => (
              <SkeletonCard key={index} />
            ))}
          </div>
        ) : blogs.length > 0 ? (
          <div className={BLOG_GRID_CLASS}>
            {blogs.map((blog, index) => (
              <GlobalCard
                key={blog.id}
                id={blog.id}
                showCostInfo={false}
                name={blog.title}
                description={blog.content.substring(0, 250) + "..."}
                isBlog={true}
                likes={blog.likeCount || 0}
                isLiked={blog.isLiked}
                images={[{ image: { url: getBlogCardImage(blog, index) } }]}
                isFeatured={blog.isFeatured}
                href={`/blog/${blog.slug}`}
                createdAt={blog.createdAt}
                time={blog.time}
                tags={blog.tags?.split(",").map(tag => formatTag(tag.trim()))}
                category={blog.tags?.split(",")[0]? formatTag(blog.tags.split(",")[0].trim()): undefined}
                customButtonText="Read"
                className="bg-card-responsive"
                productCard={true}
                // profilecard={true}
              />
            ))}
          </div>
        ) : (
          // Show "not found" only when initial load is done and no blogs match filters
          <div className="text-center py-24 text-muted-foreground">
            No blogs match your filters
          </div>
        )}

        {/* Next page on its way: a row of card placeholders where the cards will land,
            rather than a spinner with the footer right under it. */}
        {isFetching && !initialLoading && (
          <div className={cn(BLOG_GRID_CLASS, "mt-4 sm:mt-4")} aria-hidden="true">
            {Array.from({ length: 4 }).map((_, index) => (
              <SkeletonCard key={index} />
            ))}
          </div>
        )}

        {!hasMore && !isFetching && blogs.length > 0 && (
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