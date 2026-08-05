"use client";
import Link from "next/link";
import React, { useState } from "react";
import { Loader2, Rocket } from "lucide-react";
import Image from "next/image";
import { richTextToPlainText } from "@/lib/utils/richText";

const Bounty = ({ initialItems, user, totalDocs, userId, apiEndpoint }) => {
  const [items, setItems] = useState(initialItems || []);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(initialItems?.length < totalDocs);

  const loadMore = async () => {
    if (loading || !hasMore) return;
    setLoading(true);
    try {
      const nextPage = page + 1;
      const res = await fetch(`${apiEndpoint}/${userId}?page=${nextPage}&limit=12`);
      const data = await res.json();
      
      if (data.docs && data.docs.length > 0) {
        setItems((prev: any) => [...prev, ...data.docs]);
        setPage(nextPage);
        setHasMore(data.hasNextPage);
      } else {
        setHasMore(false);
      }
    } catch (error) {
      console.error("Error loading more items:", error);
    } finally {
      setLoading(false);
    }
  };

  const calculateDaysLeft = (completionDate: string) => {
    const completionDateObj = new Date(completionDate);
    const currentDate = new Date();
    const timeDiff = completionDateObj.getTime() - currentDate.getTime();
    const daysLeft = Math.ceil(timeDiff / (1000 * 60 * 60 * 24));
    return daysLeft;
  };

  return (
    <>


      <div>
        {items?.length > 0 ? (
        <div className="w-full grid grid-cols-1 gap-5 sm:gap-6 md:gap-8 md:grid-cols-2">
          {items?.map((bounty) => {
              const daysLeft = calculateDaysLeft(bounty.completionDate);
              const isExpired = daysLeft < 0;
              const isCompleted = bounty.status === "completed";
              // Descriptions may be rich-text HTML from the editor, or older plain/markdown text.
              const contentPreview = richTextToPlainText(bounty.content);

              return (
                <Link key={`bounty-${bounty.slug}-${bounty.id}`} href={`/bounties/${bounty.slug}`}>
                  <div className="flex w-full">
                    <div className="bg-card w-full p-4 sm:p-5 rounded-xl shadow-md border border-border hover:shadow-lg hover:border-primary transition-all transform hover:-translate-y-1">
                      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 sm:gap-3 mb-4 relative">
                        {bounty.isFeatured && (
                          <div className="absolute top-[-10px] -left-5 w-auto px-2 z-20 text-sm font-bold text-primary rounded-xl flex justify-center items-center">
                            <div className="relative bg-gradient-to-r from-[hsl(var(--primary))] to-[hsl(var(--accent))] text-white text-xs font-extrabold px-2 py-1 rounded-tl-lg rounded-br-lg shadow-lg overflow-hidden animate-pulse-glow">
                              FEATURED
                              <span className="absolute inset-0 bg-gradient-to-r from-transparent to-white opacity-80 w-full h-full transform translate-x-full animate-slide-glow" />
                            </div>
                          </div>
                        )}

                        <div className="text-foreground text-3xl sm:text-4xl flex items-center font-bold">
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

                        <span className="bg-muted text-sm rounded-full px-3 py-1 w-full sm:w-auto text-center">
                          {isCompleted ? (
                            <span className="text-status-success text-sm">Completed</span>
                          ) : isExpired ? (
                            <span className="text-status-danger text-sm">Expired</span>
                          ) : (
                            <span className="text-status-warning text-sm">
                              {daysLeft} day{daysLeft === 1 ? "" : "s"} left
                            </span>
                          )}
                        </span>
                      </div>

                      <h3 className="text-lg sm:text-xl font-semibold text-foreground mb-2 leading-tight line-clamp-2 capitalize text-balance">
                        {bounty.title.length > 25
                          ? `${bounty.title.substring(0, 30)}...`
                          : bounty.title}
                      </h3>

                      <p className="text-muted-foreground mb-4 line-clamp-2 text-sm sm:text-base first-letter:uppercase text-pretty">
                        {contentPreview.length > 30
                          ? `${contentPreview.substring(0, 50)}...`
                          : contentPreview || "No description provided."}
                      </p>

                      {/* Pills for type and applicants */}
                      <div className="flex flex-wrap justify-center sm:justify-end items-center gap-2 mt-4">
                        {bounty.bountyType && <span className="text-xs text-muted-foreground bg-muted border border-border rounded-full px-3 py-1 capitalize">
                          {bounty.bountyType}
                        </span>}
                        <span className="text-xs text-muted-foreground bg-muted border border-border rounded-full px-3 py-1">
                          {Array.isArray(bounty.applicants) ? bounty.applicants.length : bounty.applicants} Applicant{Array.isArray(bounty.applicants) && bounty.applicants.length !== 1 ? "s" : ""}
                        </span>
                      </div>
                    </div>
                  </div>
                </Link>
              );
            })}
        </div>
      ) : (
        <p className="text-gray-200">No Bounties yet.</p>
      )}

      {/* Load More */}
      {hasMore && (
        <div className="text-center mt-6 flex items-center justify-center">
          <div className="flex-grow border-t border-gray-300"></div>
          <button
            onClick={loadMore}
            disabled={loading}
            className="text-white font-bold cursor-pointer mx-4 disabled:opacity-50"
          >
             {loading ? <Loader2 className="w-5 h-5 sm:w-6 sm:h-6 spin-animation" /> : "▼ View More"}
          </button>
          <div className="flex-grow border-t border-gray-300"></div>
        </div>
      )}
      </div>
    </>
  );
};

export default Bounty;
