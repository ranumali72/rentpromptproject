"use client";
import React, { useState, useEffect } from "react";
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
import { ChevronDown } from "lucide-react";
import { User } from "@/server/payload-types";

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
  const [bountiesToShow, setBountiesToShow] = useState(6);

  useEffect(() => {
    const fetchBounties = async () => {
      try {
        setLoading(true);
        const res = await fetch(`/api2/bounties`);
        const getdata = await res.json();
        console.log("Fetched Data:", getdata); // Debugging log
        setData(getdata?.data || []);
      } catch (error) {
        console.error("Error fetching bounties:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchBounties();
  }, []);

  useEffect(() => {
    const filtered =
      bountyStatus === "myBounty"
        ? myBounties
        : data
            .filter((bounty) => {
              if (
                selectedCategory !== "all" &&
                !bounty?.title
                  .toLowerCase()
                  .includes(selectedCategory.toLowerCase())
              ) {
                return false;
              }
              if (
                bountyStatus !== "all" &&
                bountyStatus &&
                bounty.status !== bountyStatus
              ) {
                return false;
              }
              if (
                searchQuery &&
                !bounty.title.toLowerCase().includes(searchQuery)
              ) {
                return false;
              }
              return true;
            })
            .sort((a, b) => {
              if (sortBy === "reward") {
                const priceA =
                  typeof a.estimatedPrice === "string"
                    ? parseFloat(a.estimatedPrice.replace("$", ""))
                    : a.estimatedPrice;
                const priceB =
                  typeof b.estimatedPrice === "string"
                    ? parseFloat(b.estimatedPrice.replace("$", ""))
                    : b.estimatedPrice;
                return priceB - priceA;
              }
              if (sortBy === "posting_date") {
                const dateA = new Date(a.createdAt);
                const dateB = new Date(b.createdAt);
                return dateB.getTime() - dateA.getTime();
              }
              return 0;
            });

    setFilteredBounties(filtered);
  }, [data, selectedCategory, bountyStatus, searchQuery, sortBy]);


  const handleValueChange = (value: string) => {
    setBountyStatus(value);
    if (value === "myBounty") {
      setFilteredBounties(myBounties);
    } else {
      setFilteredBounties(data);
    }
  };

  const handleSearch = (query: string) => {
    setSearchQuery(query.toLowerCase());
  };

  const handleShowMore = () => {
    setBountiesToShow((prev) => prev + 6);
  };

  return (
    <div className="px-4 md:px-0 md:w-9/12 mx-auto py-2">
      <div className="flex flex-col md:flex-row items-center pb-5 justify-between gap-3 md:gap-8 w-full">
        <div className="w-full md:w-[50%] md:-mt-6">
          <SearchBar mainheader={false} onSearch={handleSearch} />
        </div>

        <div>
          <form className="flex gap-3 md:justify-end">
            <div className="py-2 col-span-12 lg:col-span-10">
              <Select onValueChange={(value) => setSelectedCategory(value)}>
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

            <div className="py-2 col-span-12 lg:col-span-10">
              <Select onValueChange={(value) => setSortBy(value)}>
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

            {user ? (
              <div className="py-2 col-span-12 lg:col-span-10">
                <Select onValueChange={handleValueChange}>
                  <SelectTrigger>
                    <SelectValue placeholder="All Bounties" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Bounties</SelectItem>
                    <SelectItem value="myBounty">My Bounties</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            ) : (
              ""
            )}
          </form>
        </div>
      </div>

      <div className="grid gap-5 mt-5">
        {loading ? (
          <div className="fixed flex inset-0 items-center justify-center bg-black/[0.2] p-2 backdrop-blur-md z-50 ">
            <Icons.logo className="w-[15%] md:w-[10%] lg:w-[5%] fill-white animate-pulse" />
          </div>
        ) : filteredBounties.length === 0 ? (
          <p className="text-white text-center">No bounties present</p>
        ) : (
          filteredBounties.slice(0, bountiesToShow).map((bounty, index) => (
            <div key={index}>
              <BountyCard
                key={index}
                bounty={bounty}
                index={index}
                user={user}
                bountyStatus={bountyStatus}
              />
            </div>
          ))
        )}
      </div>

      <div className="pt-12 text-lg flex justify-center">
        {filteredBounties.length > bountiesToShow && (
          <button
            className="hover:text-indigo-500 flex justify-center items-center gap-1 w-fit"
            onClick={handleShowMore}
          >
            Show More
            <ChevronDown />
          </button>
        )}
      </div>
    </div>
  );
};

export default BountyFiltersCards;
