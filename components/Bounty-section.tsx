"use client";
import React, { useEffect, useState } from "react";
import Link from "next/link";
import coinImg from "../public/img/coin-png.png";
import { EvervaultCard, Icon } from "@/components/ui/evervault-card";

export const BountySection = () => {
  const [bounties, setBounties] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBounties = async () => {
      try {
        const response = await fetch("/api2/bounties");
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
  return (
    <div className="pb-24 w-11/12 mx-auto">
      <h2 className="text-3xl md:text-4xl mx-auto text-white font-medium mb-10">
         Bounties
       </h2>
      {/* <div className="text-3xl md:text-4xl mx-auto text-white font-medium mb-10">
        Bounties
      </div>
      <Link
        className="p-10 lg:p-14 flex justify-center items-center bg-gradient-to-br from-indigo-600 to-indigo-700 flex-col md:flex-row gap-6 md:gap-0 rounded-md"
        href={"/bounties"}
      >
        <div className="border border-white/[0.2] dark:border-white/[0.2] flex flex-col items-start w-full mx-auto p-4 relative h-[30rem]">
          <Icon className="absolute h-6 w-6 -top-3 -left-3 dark:text-white text-white/[0.3]" />
          <Icon className="absolute h-6 w-6 -bottom-3 -left-3 dark:text-white text-white/[0.3]" />
          <Icon className="absolute h-6 w-6 -top-3 -right-3 dark:text-white text-white/[0.3]" />
          <Icon className="absolute h-6 w-6 -bottom-3 -right-3 dark:text-white text-white/[0.3]" />

          <EvervaultCard text="Explore Bounties" />
        </div>
      </Link> */}
      {bounties?.length > 0 ? (
              <div className="w-full grid grid-cols-1 gap-6 md:grid-cols-2">
                {bounties?.map((bounty, i) => (
                  <React.Fragment key={i}>
                    {bounty.status === "approved" && (
                      <Link href={`/bounties/${bounty.slug}`}>
                        <div className="flex w-full">
                          <div className="bg-indigo-700 w-full p-4 rounded-xl shadow-md border border-slate-300 hover:shadow-lg hover:border-indigo-400 transition-all transform hover:-translate-y-1">
                            <div className="flex justify-between items-center mb-4">
                              {/* Price Section */}
                              {bounty.isFeatured === true && (
                                <div className="absolute top-[-10px] -left-5 w-auto px-2 z-20 text-sm font-bold text-indigo-700 rounded-xl flex justify-center items-center">
                                  <div className="relative bg-gradient-to-r from-amber-500 to-pink-500 text-white text-xs font-extrabold px-2 py-1 rounded-tl-lg rounded-br-lg shadow-lg overflow-hidden animate-pulse-glow">
                                    FEATURED
                                    <span className="absolute inset-0 bg-gradient-to-r from-transparent to-white opacity-80 w-full h-full transform translate-x-full animate-slide-glow" />
                                  </div>
                                </div>
                              )}
      
                              <div className="text-white text-4xl flex items-center font-bold">
                                {bounty.estimatedPrice === 0 ? (
                                  <div className="px-3 py-1 rounded-full bg-gradient-to-r  text-white text-xl font-bold uppercase tracking-wider shadow-xl border-2 border-white transition-all duration-300 ease-in-out hover:scale-105  hover:shadow-2xl">
                                    FREE
                                  </div>
                                ) : (
                                  bounty.estimatedPrice
                                )}
                                {bounty.estimatedPrice === 0 ? (
                                  ""
                                ) : (
                                  <img
                                    src={coinImg.src}
                                    style={{ width: "35px", height: "39px" }}
                                    alt="coin"
                                     loading="lazy"
                                  />
                                )}
                              </div>
                              <button className="bg-gray-800 text-white text-sm rounded-full px-3 py-1 hover:bg-gray-600">
                                Open
                              </button>
                            </div>
      
                            {/* Bounty Title */}
                            <h3 className="text-lg sm:text-xl font-semibold text-white mb-2 leading-tight line-clamp-2">
                              {bounty.title.length > 25
                                ? `${bounty.title.substring(0, 30)}...`
                                : bounty.title}
                            </h3>
      
                            {/* Content Preview */}
                            <p className="text-gray-300 mb-4 line-clamp-1 text-md sm:text-lg">
                              {bounty.content.length > 30
                                ? `${bounty.content.substring(0, 50)}...`
                                : bounty.content}
                            </p>
      
                            {/* Bounty Type and Applicants */}
                            <div className="flex justify-between items-center">
                              <p className="text-sm text-indigo-200 ">
                                type: {bounty.bountyType}
                              </p>
                              <p className="text-white text-sm">
                                {bounty?.applicants?.length} applicants
                              </p>
                            </div>
                          </div>
                        </div>
                      </Link>
                    )}
                  </React.Fragment>
                ))}
              </div>
            ) : (
              <p className="text-gray-200">No Bounties yet.</p>
            )}
    </div>
  );
};
