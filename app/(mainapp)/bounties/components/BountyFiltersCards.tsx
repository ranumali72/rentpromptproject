"use client";
import React, { useState, useEffect, useRef, useCallback } from "react";
import SearchBar from "@/components/ui/searchbar";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Icons } from "@/components/Icons";
import BountyCard from "@/components/BountyCard";
import { User } from "@/server/payload-types";
import { Loader2, SlidersHorizontal, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import FilterComponent from "@/components/ui/filterComponent";

interface BountyFiltersCardsProps {
  user: User | null;
  myBounties: any;
}

const BountyFiltersCards = ({ user, myBounties }: BountyFiltersCardsProps) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [sortBy, setSortBy] = useState("");
  const [bountyStatus, setBountyStatus] = useState("");
  const [filteredBounties, setFilteredBounties] = useState<Bounty[]>([]);
  const [data, setData] = useState<Bounty[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [hasMore, setHasMore] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [noMoreData, setNoMoreData] = useState(false);
  const lastBountyRef = useRef<HTMLDivElement>(null);
  const observerRef = useRef<HTMLDivElement | null>(null);

  // Marketplace-style filter states
  const [showFilters, setShowFilters] = useState(false);
  const [showMobileFilters, setShowMobileFilters] = useState(false);
  const [sortingString, setSortingString] = useState("");
  const [filters, setFilters] = useState([
    {
      title: "Sort By",
      options: [
        { label: "All", value: "all", checked: true },
        { label: "Featured", value: "isFeatured", checked: false },
        { label: "Most Popular", value: "likes", checked: false },
        { label: "Latest", value: "posting_date", checked: false },
        { label: "Highest Reward", value: "reward", checked: false },
      ],
    },
    {
      title: "Bounty Categories",
      options: [
        { label: "All", value: "all", checked: true },
        { label: "AI", value: "AI", checked: false },
        { label: "Blockchain", value: "Blockchain", checked: false },
        { label: "Mobile", value: "Mobile", checked: false },
        { label: "ML", value: "ML", checked: false },
        { label: "Web", value: "Web", checked: false },
      ],
    },
    {
      title: "Bounty Status",
      options: [
        { label: "All Bounties", value: "all", checked: true },
        { label: "My Bounties", value: "myBounty", checked: false },
        { label: "Applied Bounties", value: "myApplidBounties", checked: false },
      ],
    },
  ]);
  // console.log("user==>", user);
 const fetchBounties = async () => {
  if (!hasMore) return;

    // if (page === 1) setLoading(true);
  setIsLoadingMore(true);
  try {
    const res = await fetch(`/api2/bounties?page=${page}&limit=${limit}`);
    const getdata = await res.json();
    const newData = getdata?.data || [];

    if (newData.length > 0) {
      setData((prevData) => {
        const existingIds = new Set(prevData.map((bounty) => bounty.id));
        const uniqueNewData = newData.filter((bounty) => !existingIds.has(bounty.id));
        return [...prevData, ...uniqueNewData];
      });
      setHasMore(getdata.hasMore);
    } else {
      setHasMore(false);
    }
  } catch (error) {
    console.error("Error fetching bounties:", error);
  } finally {
    setIsLoadingMore(false);
  }
};


  useEffect(() => {
    fetchBounties();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page]);

  
const updateFilteredBounties = useCallback(() => {
  let filtered: Bounty[] = [];

  const query = searchQuery.trim().toLowerCase();

  // Get active filter values from filters state
  const activeSortBy = filters.find(section => section.title === "Sort By")?.options.find(opt => opt.checked)?.value || "all";
  const activeCategory = filters.find(section => section.title === "Bounty Categories")?.options.find(opt => opt.checked)?.value || "all";
  const activeBountyStatus = filters.find(section => section.title === "Bounty Status")?.options.find(opt => opt.checked)?.value || "all";

  if (activeBountyStatus === "myBounty") {
    filtered = myBounties;
  } else if (activeBountyStatus === "myApplidBounties") {
    const appliedIds = new Set(
      (user?.bountiesApplied || []).map((item) => item.bountyId)
    );
    filtered = data.filter((bounty) => appliedIds.has(bounty.id));
  } else {
    filtered = data
      .filter((bounty) => {
        // Category filter
        if (activeCategory !== "all" && !bounty.title?.toLowerCase().includes(activeCategory.toLowerCase())) {
          return false;
        }
        
        // Featured filter
        if (activeSortBy === "isFeatured" && !bounty.isFeatured) {
          return false;
        }
        
        // Search query filter
        if (query && !bounty.title.toLowerCase().includes(query)) {
          return false;
        }
        
        return true;
      })
      .sort((a, b) => {
        if (activeSortBy === "reward") {
          const priceA = typeof a.estimatedPrice === "string"
            ? parseFloat(a.estimatedPrice.replace("$", ""))
            : a.estimatedPrice;
          const priceB = typeof b.estimatedPrice === "string"
            ? parseFloat(b.estimatedPrice.replace("$", ""))
            : b.estimatedPrice;
          return priceB - priceA;
        }
        if (activeSortBy === "posting_date") {
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        }
        if (activeSortBy === "likes") {
          return (b.likes?.length || 0) - (a.likes?.length || 0);
        }
        return 0;
      });
  }

  setFilteredBounties(filtered);
  setNoMoreData(filtered.length === 0 && data.length > 0);
}, [data, filters, searchQuery, myBounties, user]);

useEffect(() => {
  updateFilteredBounties();
}, [updateFilteredBounties]);

useEffect(() => {
  fetchBounties();
}, [page]);

const observerCallback = useCallback(
  (entries: IntersectionObserverEntry[]) => {
    if (entries[0].isIntersecting && hasMore && !isLoadingMore) {
      setPage((prevPage) => prevPage + 1);
    }
  },
  [hasMore, isLoadingMore]
);

useEffect(() => {
  const observer = new IntersectionObserver(observerCallback, { threshold: 1.0 });
  const currentRef = observerRef.current;
  if (currentRef) observer.observe(currentRef);
  return () => {
    if (currentRef) observer.unobserve(currentRef);
  };
}, [observerCallback]);




  // useEffect(() => {
  //   const observer = new IntersectionObserver(
  //     (entries) => {
  //       if (entries[0].isIntersecting && hasMore && !isLoadingMore) {
  //         setIsLoadingMore(true);
  //         setPage((prevPage) => prevPage + 1);
  //       }
  //     },
  //     { threshold: 1 }
  //   );

  //   if (lastBountyRef.current) {
  //     observer.observe(lastBountyRef.current);
  //   }

  //   return () => {
  //     if (lastBountyRef.current) {
  //       observer.unobserve(lastBountyRef.current);
  //     }
  //   };
  // }, [hasMore, isLoadingMore]);

  // const handleValueChange = (value: string) => {
  //   setBountyStatus(value);
  //   if (value === "myBounty") {
  //     setFilteredBounties(myBounties);
  //   } else {
  //     setFilteredBounties(data);
  //   }
  // };
  const handleValueChange = (value: string) => {
    setBountyStatus(value);
  };
  const handleSearch = (query: string) => {
    setSearchQuery(query.toLowerCase());
  };

  // Filter handlers
  const handleClearFilters = () => {
    setFilters(prevFilters => prevFilters.map(section => ({
      ...section,
      options: section.options.map(option => ({
        ...option,
        checked: option.value === "all"
      }))
    })));
    setSelectedCategory("all");
    setSortBy("");
    setBountyStatus("");
    setSortingString("");
  };

  const handleOptionChange = (sectionTitle: string, optionValue: string, checked: boolean) => {
    console.log("Filter clicked:", sectionTitle, optionValue, checked);
    
    setFilters(prevFilters => prevFilters.map(section => {
      if (section.title === sectionTitle) {
        return {
          ...section,
          options: section.options.map(option => ({
            ...option,
            checked: option.value === optionValue
          }))
        };
      }
      return section;
    }));

    // Update legacy state variables for backward compatibility
    if (sectionTitle === "Bounty Categories") {
      setSelectedCategory(optionValue === "all" ? "all" : optionValue);
    } else if (sectionTitle === "Sort By") {
      setSortBy(optionValue === "all" ? "" : optionValue);
      setSortingString(optionValue === "all" ? "" : optionValue);
    } else if (sectionTitle === "Bounty Status") {
      setBountyStatus(optionValue === "all" ? "" : optionValue);
    }
  };

  // Sort dropdown label
  const sortLabel = () => {
    switch (sortingString) {
      case "likes":
        return "Most liked";
      case "isFeatured":
        return "Featured";
      case "posting_date":
        return "Latest";
      case "reward":
        return "Highest Reward";
      default:
        return "Most relevant";
    }
  };

  return (
    <div className="px-4 md:px-0 md:w-9/12 mx-auto py-2">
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

      <div className="flex flex-col md:flex-row items-center pb-5 justify-between gap-3 md:gap-8 w-full">
        <div className="w-full md:w-[50%] md:-mt-6">
          <SearchBar mainheader={false} onSearch={handleSearch} />
        </div>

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

          {/* Sort dropdown */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="secondaryContrast" className="flex items-center gap-2">
                <Sparkles className="h-4 w-4" /> {sortLabel()}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-44">
              <DropdownMenuLabel>Sort by</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => {
                setSortingString("");
                setSortBy("");
                setFilters(prev => prev.map(section =>
                  section.title === "Sort By"
                    ? { ...section, options: section.options.map(opt => ({ ...opt, checked: opt.value === "all" })) }
                    : section
                ));
              }}>Most relevant</DropdownMenuItem>
              <DropdownMenuItem onClick={() => {
                setSortingString("isFeatured");
                setSortBy("isFeatured");
                setFilters(prev => prev.map(section =>
                  section.title === "Sort By"
                    ? { ...section, options: section.options.map(opt => ({ ...opt, checked: opt.value === "isFeatured" })) }
                    : section
                ));
              }}>Featured</DropdownMenuItem>
              <DropdownMenuItem onClick={() => {
                setSortingString("likes");
                setSortBy("likes");
                setFilters(prev => prev.map(section =>
                  section.title === "Sort By"
                    ? { ...section, options: section.options.map(opt => ({ ...opt, checked: opt.value === "likes" })) }
                    : section
                ));
              }}>Most liked</DropdownMenuItem>
              <DropdownMenuItem onClick={() => {
                setSortingString("posting_date");
                setSortBy("posting_date");
                setFilters(prev => prev.map(section =>
                  section.title === "Sort By"
                    ? { ...section, options: section.options.map(opt => ({ ...opt, checked: opt.value === "posting_date" })) }
                    : section
                ));
              }}>Latest</DropdownMenuItem>
              <DropdownMenuItem onClick={() => {
                setSortingString("reward");
                setSortBy("reward");
                setFilters(prev => prev.map(section =>
                  section.title === "Sort By"
                    ? { ...section, options: section.options.map(opt => ({ ...opt, checked: opt.value === "reward" })) }
                    : section
                ));
              }}>Highest Reward</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
      <div className="grid gap-5 mt-5">
        {/* Loader Only on First Page Load */}
        {loading && page === 1 ? (
          <div className="fixed flex inset-0 items-center justify-center bg-black/[0.2] p-2 backdrop-blur-md z-50 ">
            <Icons.logo className="w-[15%] md:w-[10%] lg:w-[5%] fill-white animate-pulse" />
          </div>
        ) : filteredBounties.length > 0 ? (
          filteredBounties.map((bounty, index) => (
            <div
              key={index}
              ref={index === filteredBounties.length - 1 ? lastBountyRef : null}
            >
              <BountyCard
                key={index}
                bounty={bounty}
                index={index}
                user={user}
                bountyStatus={bountyStatus}
              />
            </div>
          ))
        ) : (
          // Show "No bounties present" only if loading is false and no data available
          !loading &&
          !isLoadingMore && (
            <p className="text-white text-center">No bounties present</p>
          )
        )}

        {/* Show Infinite Scroll Loader */}
        {isLoadingMore && (
          <div className="flex justify-center items-center py-4">
            <Loader2 className="h-8 w-8 spin-animation font-normal" />
          </div>
        )}

        {/* No More Bounties Message */}
        {!hasMore && !isLoadingMore && filteredBounties.length > 0 && (
          <div className="flex justify-center items-center py-4">
            <p className="text-white">No more bounties to fetch.</p>
          </div>
        )}

        <div ref={lastBountyRef} />
      </div>
    </div>
  );
};

export default BountyFiltersCards;
