"use client";
import React, { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Target } from "lucide-react";
import { Button } from "@/components/ui/button";

export const BountySection = () => {
  const [bounties, setBounties] = useState([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const fetchBounties = async () => {
      try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/bounties/top`, { cache: "no-store" });

        const data = await response.json();
        setBounties(data.data);
      } catch (error) {
        console.error("Error fetching bounties:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchBounties();
  }, []);

  const calculateDaysLeft = (completionDate: string) => {
    const completionDateObj = new Date(completionDate);
    const currentDate = new Date();
    const timeDiff = completionDateObj.getTime() - currentDate.getTime();
    const daysLeft = Math.ceil(timeDiff / (1000 * 60 * 60 * 24));
    return daysLeft;
  };

  const displayBounties = React.useMemo(() => {
    return Array.isArray(bounties) ? bounties : [];
  }, [bounties]);

  return (
    <div className="container mx-auto px-4 pb-12 md:pb-24">
     <div className="flex items-center justify-between mb-10">
        <h2 className="text-3xl md:text-4xl font-medium text-secondary-foreground">
          Bounties
        </h2> 
        <Link prefetch={false} href="https://rentprompts.ai/bounties" target="_blank" rel="noreferrer">
          <Button className="w-full sm:w-auto bg-primary  text-white font-semibold py-2.5 px-5 rounded-full text-sm sm:text-base md:text-lg transition-transform hover:scale-105">
            Explore More →
          </Button>
        </Link>
      </div>

      {loading ? (
        <div className="w-full overflow-x-auto overflow-y-visible pb-4 snap-x snap-mandatory [-ms-overflow-style:'none'] [scrollbar-width:'none'] [&::-webkit-scrollbar]:hidden">
          <div className="flex gap-5 sm:gap-6 md:gap-8 min-w-full pr-4 sm:pr-6 md:pr-8">
            {[...Array(4)].map((_, index) => (
              <div
                key={index}
                className="flex w-full min-w-[280px] sm:min-w-[360px] md:min-w-[420px] snap-start"
              >
                <div className="bg-card w-full p-4 sm:p-5 rounded-xl shadow-md border border-border">
                  {/* Featured badge skeleton */}
                  <div className="flex items-start justify-between gap-4 sm:gap-3 mb-4">
                    <div className="flex flex-col items-start gap-2">
                      <div className="bg-gradient-to-r from-gray-300 to-gray-200 text-transparent text-xs font-extrabold px-3 py-1 rounded-tl-lg rounded-br-lg animate-pulse">
                        FEATURED
                      </div>

                      {/* Price skeleton */}
                      <div className="flex items-center gap-2">
                        <div className="h-8 w-16 bg-gray-300 rounded animate-pulse"></div>
                        <div className="h-8 w-8 bg-gray-300 rounded-full animate-pulse"></div>
                      </div>
                    </div>

                    {/* Days left skeleton */}
                    <div className="h-6 w-20 bg-gray-300 rounded-full animate-pulse"></div>
                  </div>

                  {/* Title skeleton */}
                  <div className="mb-2">
                    <div className="h-6 w-3/4 bg-gray-300 rounded animate-pulse mb-2"></div>
                    <div className="h-6 w-1/2 bg-gray-300 rounded animate-pulse"></div>
                  </div>

                  {/* Content skeleton */}
                  <div className="mb-4">
                    <div className="h-4 w-full bg-gray-300 rounded animate-pulse mb-2"></div>
                    <div className="h-4 w-2/3 bg-gray-300 rounded animate-pulse"></div>
                  </div>

                  {/* Pills skeleton */}
                  <div className="flex flex-wrap justify-center sm:justify-end items-center gap-2 mt-4">
                    <div className="h-6 w-16 bg-gray-300 rounded-full animate-pulse"></div>
                    <div className="h-6 w-24 bg-gray-300 rounded-full animate-pulse"></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : displayBounties.length > 0 ? (
        <div className="w-full overflow-x-auto overflow-y-visible pb-4 snap-x snap-mandatory [-ms-overflow-style:'none'] [scrollbar-width:'none'] [&::-webkit-scrollbar]:hidden">
          <div className="flex gap-5 sm:gap-6 md:gap-8 min-w-full pr-4 sm:pr-6 md:pr-8">
            {displayBounties.map((bounty) => {
              const daysLeft = calculateDaysLeft(bounty.completionDate);
              const isExpired = daysLeft < 0;
              const isCompleted = bounty.status === "completed";
              const typeLabel = typeof bounty.type === "string" ? bounty.type.trim() : "";

              return (
                <Link key={bounty.slug} href={`https://rentprompts.ai/bounties/${bounty.slug}`} target="_blank">
                  <div className="flex w-full min-w-[280px] sm:min-w-[360px] md:min-w-[420px] snap-start">
                    <div className="bg-card w-full p-4 sm:p-5 rounded-xl shadow-md border border-border ring-1 ring-border hover:ring-primary hover:border-primary transition-all">
                      <div className="flex items-start justify-between gap-4 sm:gap-3 mb-4">
                        <div className="flex flex-col items-start gap-2">
                          <div className="text-foreground text-3xl sm:text-4xl flex items-center font-bold gap-2">
                            {bounty.estimatedPrice === 0 ? (
                              <div className="px-3 py-1 rounded-full bg-gradient-to-r text-white text-xl font-bold uppercase tracking-wider shadow-xl border-2 border-border transition-all duration-300 ease-in-out hover:scale-105 hover:shadow-2xl bg-primary">
                                FREE
                              </div>
                            ) : (
                              <>
                                {bounty.estimatedPrice}
                                <Image
                                  src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
                                  width={35}
                                  height={39}
                                  alt="coin"
                                />
                              </>
                            )}
                          </div>
                        </div>

                        <button className="bg-muted text-foreground text-sm rounded-full px-3 py-1 hover:bg-muted/70 self-start sm:self-center ml-2">
                          {isCompleted ? (
                            <p className="text-green-500 text-sm">Completed</p>
                          ) : isExpired ? (
                            <p className="text-red-500 text-sm">Expired</p>
                          ) : (
                            <p className="text-yellow-500 text-sm">
                              {daysLeft} day{daysLeft === 1 ? "" : "s"} left
                            </p>
                          )}
                        </button>
                      </div>

                      <h3 className="text-lg sm:text-xl font-semibold text-secondary-foreground mb-2 leading-tight line-clamp-2 capitalize text-balance">
                        {bounty.title.length > 25
                          ? `${bounty.title.substring(0, 30)}...`
                          : bounty.title}
                      </h3>

                      <p className="text-muted-foreground mb-4 line-clamp-2 text-sm sm:text-base first-letter:uppercase text-pretty">
                        {bounty.content.length > 30
                          ? `${bounty.content.substring(0, 50)}...`
                          : bounty.content}
                      </p>

                      {/* Pills for type and applicants */}
                      <div className="flex flex-wrap justify-center sm:justify-end items-center gap-2 mt-4">
                        {typeLabel && (
                          <span className="text-xs text-white bg-muted border border-border rounded-full px-3 py-1 capitalize">
                            {typeLabel}
                          </span>
                        )}
                        <span className="text-xs text-white bg-muted border border-border rounded-full px-3 py-1">
                          {bounty.applicants} Applicant{bounty.applicants === 1 ? "" : "s"}
                        </span>
                      </div>
                    </div>
                  </div>
                </Link>
              );
            })}
            {/* Spacer to prevent clipping on the last card */}
            <div className="flex-none w-1 sm:w-2" />
          </div>
        </div>
      ) : (
        <p className="text-muted-foreground">No Bounties yet.</p>
      )}
    </div>
  );
};
