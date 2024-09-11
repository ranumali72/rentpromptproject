

import coinImg from "../../../public/img/coin-png.png";
import Link from "next/link";
import React from "react";
import { Rocket } from "lucide-react";

const Bounty = ({ bounties, user }) => {
  return (
    <>
      <div className="flex gap-2 items-center mb-3 mt-5">
        <Rocket className="w-6 h-6 sm:w-8 sm:h-8 " />
        <div className="sm:text-4xl text-2xl font-medium ">Bounties</div>
      </div>

      {bounties?.length > 0 ? (
        <div className="w-full grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
          {bounties?.map((bounty, i) => (
            <React.Fragment key={i}>
              {bounty.status === "approved" && (
                <Link href={`/bounties/slug?id=${bounty.id}`}>
                  <div className="flex w-full">
                    <div className="bg-indigo-700 w-full p-4 rounded-lg shadow-md border border-slate-300 hover:shadow-lg hover:border-indigo-400 transition-all transform hover:-translate-y-1">
                      <div className="flex justify-between items-center mb-4">
                        {/* Price Section */}
                        <div className="text-white text-xl sm:text-3xl flex items-center font-semibold">
                          <img
                            src={coinImg.src}
                            width={32}
                            height={35}
                            alt="coin"
                           
                          />
                          {bounty.estimatedPrice}
                        </div>
                        <button className="bg-gray-800 text-white text-sm rounded-full px-3 py-1 hover:bg-gray-600">
                          Open
                        </button>
                      </div>

                      {/* Bounty Title */}
                      <h3 className="text-lg sm:text-xl font-semibold text-white mb-2 leading-tight">
                        {bounty.title.length > 25
                          ? `${bounty.title.substring(0, 22)}...`
                          : bounty.title}
                      </h3>

                      {/* Content Preview */}
                      <p className="text-gray-300 mb-4 line-clamp-3 text-md sm:text-lg">
                        {bounty.content.length > 30
                          ? `${bounty.content.substring(0, 40)}...`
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
        <p className="text-gray-500 mt-4">No Bounties yet.</p>
      )}
    </>
  );
};

export default Bounty;
