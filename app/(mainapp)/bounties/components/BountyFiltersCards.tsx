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
import { Loader2 } from "lucide-react";

interface Bounty {
  id: string;
  title: string;
  description: string;
  category: string;
  status?: string;
  estimatedPrice?: string | number;
  createdAt: string;
  applicants?: any[];
}

interface BountyFiltersCardsProps {
  user: User | null;
  myBounties: Bounty[];
}

const LIMIT = 10;

const BountyFiltersCards = ({ user, myBounties }: BountyFiltersCardsProps) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [sortBy, setSortBy] = useState("");
  const [bountyStatus, setBountyStatus] = useState("");
  const [filteredBounties, setFilteredBounties] = useState<Bounty[]>([]);
  const [data, setData] = useState<Bounty[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [isFetching, setIsFetching] = useState(false);

  const observerRef = useRef<HTMLDivElement | null>(null);
  const debounceTimer = useRef<NodeJS.Timeout | null>(null);
  const initialLoad = useRef(true);
  const abortControllerRef = useRef<AbortController | null>(null);

  // Fetch bounties from API - optimized with abort controller
  const fetchBounties = useCallback(async (reset: boolean = false) => {
    // Abort any ongoing request
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    
    const controller = new AbortController();
    abortControllerRef.current = controller;
    
    if (isFetching || (!hasMore && !reset)) return;
    
    setIsFetching(true);

    try {
      if (reset) {
        setLoading(true);
      } else if (page > 1) {
        setIsLoadingMore(true);
      }

      const url = `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/bounties/getAllBounty?page=${reset ? 1 : page}&limit=${LIMIT}`;
      const res = await fetch(url, { signal: controller.signal });

      if (controller.signal.aborted) return;

      const getdata = await res.json();
      const newData: Bounty[] = getdata?.data || [];

      setData((prev) => {
        if (reset) return newData;
        const existingIds = new Set(prev.map((b) => b.id));
        return [...prev, ...newData.filter((b) => !existingIds.has(b.id))];
      });

      setHasMore(getdata.hasMore ?? newData.length === LIMIT);
      
      if (reset) {
        initialLoad.current = false;
      }
    } catch (error: any) {
      if (error.name === 'AbortError') {
        console.log('Fetch aborted');
      } else {
        console.error("Error fetching bounties:", error);
      }
    } finally {
      setLoading(false);
      setIsLoadingMore(false);
      setIsFetching(false);
    }
  }, [page, hasMore, isFetching]);

  // Initial fetch only once
  useEffect(() => {
    if (initialLoad.current) {
      fetchBounties(true);
    }

    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, []);

  // Pagination fetch
  useEffect(() => {
    if (page > 1 && !initialLoad.current) {
      fetchBounties(false);
    }
  }, [page]);

  // Update filtered bounties based on filters
  useEffect(() => {
    if (data.length === 0) return;

    let filtered: Bounty[] = [];
    const query = searchQuery.trim().toLowerCase();

    // Special cases for my bounties and applied bounties
    if (bountyStatus === "myBounty") {
      filtered = myBounties;
    } else if (bountyStatus === "myApplidBounties") {
      const appliedIds = new Set(
        (user?.bountiesApplied || []).map((item) => item.bountyId)
      );
      filtered = data.filter((bounty) => appliedIds.has(bounty.id));
    } else {
      // Regular filtering
      filtered = data.filter((bounty) => {
        // Category filter
        if (selectedCategory !== "all" && bounty.category !== selectedCategory) {
          return false;
        }
        
        // Status filter
        if (bountyStatus && bountyStatus !== "all" && bounty.status !== bountyStatus) {
          return false;
        }
        
        // Search query filter
     
             if (query && !bounty.title.toLowerCase().includes(query)) {
          return false;
        }
        
        return true;
      });
    }

    // Sorting
    if (sortBy === "reward") {
      filtered.sort(
        (a, b) =>
          (parseFloat(String(b.estimatedPrice)) || 0) -
          (parseFloat(String(a.estimatedPrice)) || 0)
      );
    } else if (sortBy === "posting_date") {
      filtered.sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
    }

    setFilteredBounties(filtered);
  }, [data, selectedCategory, bountyStatus, searchQuery, sortBy, myBounties, user]);

  // Infinite Scroll
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasMore && !isLoadingMore && !loading && !initialLoad.current) {
          setPage((prev) => prev + 1);
        }
      },
      { threshold: 0.5 }
    );

    const currentRef = observerRef.current;
    if (currentRef) observer.observe(currentRef);
    
    return () => {
      if (currentRef) observer.unobserve(currentRef);
    };
  }, [hasMore, isLoadingMore, loading]);

  // Debounced Search with cleanup
  const handleSearch = useCallback((query: string) => {
    if (debounceTimer.current) clearTimeout(debounceTimer.current);
    
    debounceTimer.current = setTimeout(() => {
      setSearchQuery(query.toLowerCase());
    }, 400);
  }, []);

  // Reset data when filters change
  useEffect(() => {
    if (!initialLoad.current) {
      setPage(1);
      setData([]);
      fetchBounties(true);
    }
  }, [selectedCategory, sortBy, bountyStatus]);

  // Cleanup timers on unmount
  useEffect(() => {
    return () => {
      if (debounceTimer.current) {
        clearTimeout(debounceTimer.current);
      }
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, []);

  return (
    <div className="px-4 md:px-0 md:w-9/12 mx-auto py-2">
      {/* Filters */}
      <div className="flex flex-col md:flex-row items-center pb-5 justify-between gap-3 md:gap-8 w-full">
        <div className="w-full md:w-[50%] md:-mt-6">
          <SearchBar mainheader={false} onSearch={handleSearch} />
        </div>

        <form className="flex gap-3 md:justify-end">
          <div className="py-2">
            <Select
              onValueChange={(value) => {
                setSelectedCategory(value);
              }}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Sort By Categories" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All</SelectItem>
                <SelectItem value="AI">AI</SelectItem>
                <SelectItem value="Blockchain">Blockchain</SelectItem>
                <SelectItem value="Mobile">Mobile</SelectItem>
                <SelectItem value="ML">ML</SelectItem>
                <SelectItem value="Web">Web</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="py-2">
            <Select
              onValueChange={(value) => {
                setSortBy(value);
              }}
            >
              <SelectTrigger>
                <SelectValue placeholder="Sort By" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="posting_date">Posting Date</SelectItem>
                <SelectItem value="recommended">Recommended</SelectItem>
                <SelectItem value="reward">Reward</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {user && (
            <div className="py-2">
              <Select
                onValueChange={(value) => {
                  setBountyStatus(value);
                }}
              >
                <SelectTrigger>
                  <SelectValue placeholder="All Bounties" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Bounties</SelectItem>
                  <SelectItem value="myBounty">My Bounties</SelectItem>
                  <SelectItem value="myApplidBounties">
                    Applied Bounties
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
          )}
        </form>
      </div>

      {/* Bounty List */}
      <div className="grid gap-5 mt-5">
        {loading && page === 1 ? (
          <div className="fixed flex inset-0 items-center justify-center bg-black/[0.2] p-2 backdrop-blur-md z-50">
            <Icons.logo className="w-[15%] md:w-[10%] lg:w-[5%] fill-white animate-pulse" />
          </div>
        ) : filteredBounties.length > 0 ? (
          filteredBounties.map((bounty, index) => (
            <BountyCard
              key={bounty.id}
              bounty={bounty}
              index={index}
              user={user}
              bountyStatus={bountyStatus}
            />
          ))
        ) : (
          !loading && <p className="text-white text-center">No bounties found</p>
        )}

        {isLoadingMore && (
          <div className="flex justify-center items-center py-4">
            <Loader2 className="h-8 w-8 animate-spin text-white" />
          </div>
        )}

        {!hasMore && !isLoadingMore && filteredBounties.length > 0 && (
          <div className="flex justify-center items-center py-4">
            <p className="text-white">No more bounties to load</p>
          </div>
        )}

        <div ref={observerRef} className="h-2" />
      </div>
    </div>
  );
};

export default BountyFiltersCards;