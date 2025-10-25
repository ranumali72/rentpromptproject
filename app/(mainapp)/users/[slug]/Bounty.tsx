"use client";
import Link from "next/link";
import React, { useState } from "react";
import { Rocket } from "lucide-react";
import Image from "next/image";

const Bounty = ({ bounties, user }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const bountyToShow = isExpanded ? bounties : bounties.slice(0, 4);

  const getBountyStatus = (bounty) => {
    const now = new Date();
    const completionDate = bounty?.completionDate
      ? new Date(bounty.completionDate)
      : null;

    if (bounty.status === "completed") {
      return "Completed"; // or Closed if you prefer wording
    }

    if (completionDate && completionDate.getTime() < now.getTime()) {
      return "Expired";
    }

    if (bounty.status === "approved") {
      return "Open";
    }

    return bounty.status; // fallback (e.g., pending, rejected, etc.)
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
      <div className="flex gap-2 items-center">
        <Rocket className="w-6 h-6 sm:w-8 sm:h-8 " />
        <div className="sm:text-4xl text-2xl font-medium ">Bounties</div>
      </div>

      <div>
        {bounties?.length > 0 ? (
        <div className="w-full grid grid-cols-1 gap-5 sm:gap-6 md:gap-8 md:grid-cols-2">
          {bountyToShow?.map((bounty) => {
              const daysLeft = calculateDaysLeft(bounty.completionDate);
              const isExpired = daysLeft < 0;
              const isCompleted = bounty.status === "completed";

              return (
                <Link key={bounty.slug} href={`https://rentprompts.ai/bounties/${bounty.slug}`} target="_blank">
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

                        <button className="bg-muted text-foreground text-sm rounded-full px-3 py-1 hover:bg-muted/70 w-full sm:w-auto">
                          {isCompleted ? (
                            <span className="text-green-500 text-sm">Completed</span>
                          ) : isExpired ? (
                            <span className="text-red-500 text-sm">Expired</span>
                          ) : (
                            <span className="text-yellow-500 text-sm">
                              {daysLeft} day{daysLeft === 1 ? "" : "s"} left
                            </span>
                          )}
                        </button>
                      </div>

                      <h3 className="text-lg sm:text-xl font-semibold text-foreground mb-2 leading-tight line-clamp-2 capitalize text-balance">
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
                        {bounty.bountyType && <span className="text-xs text-white bg-muted border border-border rounded-full px-3 py-1 capitalize">
                          {bounty.bountyType}
                        </span>}
                        <span className="text-xs text-white bg-muted border border-border rounded-full px-3 py-1">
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

      {/* Expand / Collapse */}
      {bounties?.length > 4 && (
        <div className="text-center mt-6 flex items-center justify-center">
          <div className="flex-grow border-t border-gray-300"></div>
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="text-white font-bold cursor-pointer mx-4"
          >
            {isExpanded ? "▲ View Less" : "▼ View More"}
          </button>
          <div className="flex-grow border-t border-gray-300"></div>
        </div>
      )}
      </div>
    </>
  );
};

export default Bounty;
