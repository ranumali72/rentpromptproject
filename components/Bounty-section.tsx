"use client";
import React, { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";

export const BountySection = () => {
  const [bounties, setBounties] = useState([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const fetchBounties = async () => {
      try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/bounties/getAllBounty?featured=true&limit=4&depth=0`, );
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

  return (
    <div className="pb-12 md:pb-24 w-11/12 mx-auto">
      <div className="flex items-center justify-between mb-10">
        <div className="text-foreground text-3xl md:text-4xl font-medium">Bounties</div>
        <Link prefetch={true} href={"/bounties"}>
          <button className="bg-gradient-to-r from-primary to-accent text-white font-semibold py-2 px-4 rounded-full text-sm md:text-md">
            READ MORE →
          </button>
        </Link>
      </div>

      {loading ? (
        <div className="flex justify-center items-center">
          <p className="text-muted-foreground">Loading bounties...</p>
        </div>
      ) : bounties?.length > 0 ? (
        <div className="w-full grid grid-cols-1 gap-6 md:grid-cols-2">
          {bounties
            ?.filter((bounty) => bounty.isFeatured)
            .slice(0, 4)
            .map((bounty) => {
              const daysLeft = calculateDaysLeft(bounty.completionDate);
              const isExpired = daysLeft < 0;
              const isCompleted = bounty.status === "completed";

              return (
                <Link key={bounty.slug} href={`/bounties/${bounty.slug}`}
                onMouseEnter={() => router.prefetch(`/bounties/${bounty.slug}`)}>
                  <div className="flex w-full">
                    <div className="bg-card w-full p-4 rounded-xl shadow-md border border-border hover:shadow-lg hover:border-primary transition-all transform hover:-translate-y-1">
                      <div className="flex justify-between items-center mb-4 relative">
                        {bounty.isFeatured && (
                          <div className="absolute top-[-10px] -left-5 w-auto px-2 z-20 text-sm font-bold text-primary rounded-xl flex justify-center items-center">
                            <div className="relative bg-gradient-to-r from-[hsl(var(--primary))] to-[hsl(var(--accent))] text-white text-xs font-extrabold px-2 py-1 rounded-tl-lg rounded-br-lg shadow-lg overflow-hidden animate-pulse-glow">
                              FEATURED
                              <span className="absolute inset-0 bg-gradient-to-r from-transparent to-white opacity-80 w-full h-full transform translate-x-full animate-slide-glow" />
                            </div>
                          </div>
                        )}

                        <div className="text-foreground text-4xl flex items-center font-bold">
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

                        <button className="bg-muted text-foreground text-sm rounded-full px-3 py-1 hover:bg-muted/70">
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

                      <h3 className="text-lg sm:text-xl font-semibold text-foreground mb-2 leading-tight line-clamp-2 capitalize">
                        {bounty.title.length > 25
                          ? `${bounty.title.substring(0, 30)}...`
                          : bounty.title}
                      </h3>

                      <p className="text-muted-foreground mb-4 line-clamp-1 text-md sm:text-lg first-letter:uppercase">
                        {bounty.content.length > 30
                          ? `${bounty.content.substring(0, 50)}...`
                          : bounty.content}
                      </p>

                      {/* Pills for type and applicants */}
                      <div className="flex justify-end items-center gap-2 mt-4">
                        <span className="text-xs text-white bg-muted border border-border rounded-full px-3 py-1 capitalize">
                          {bounty.type}
                        </span>
                        <span className="text-xs text-white bg-muted border border-border rounded-full px-3 py-1">
                          {bounty.applicants} Applicant{bounty.applicants === 1 ? "" : "s"}
                        </span>
                      </div>
                    </div>
                  </div>
                </Link>
              );
            })}
        </div>
      ) : (
        <p className="text-muted-foreground">No Bounties yet.</p>
      )}
    </div>
  );
};
