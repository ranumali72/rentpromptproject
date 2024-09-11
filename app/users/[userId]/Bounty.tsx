import coinImg from "../../../public/img/coin-png.png";
import Link from "next/link";
import React from "react";
import { MessageSquarePlus, Rocket, Dot } from "lucide-react";


const Bounty = ({bounties, user}) => {

    return (
        <>
        <div className="flex gap-2 items-center">
            <Rocket className="w-5 h-5 sm:w-6 sm:h-6" />
            <div className="sm:text-3xl text-2xl font-medium">Bounties</div>
          </div>
          {bounties?.length > 0 ? (
            <div className="w-full grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 md:grid-cols-3 lg:grid-cols-4 md:gap-y-10 lg:gap-x-8">
              {bounties?.map((bounty: any, i) => (
                <React.Fragment  key={i}>
                  {bounty.status === "approved" && (
                 <Link href={`/bounties/slug?id=${bounty.id}`}>
                    <div className="flex justify-start gap-6" >
                      <div className="bg-indigo-700 w-full max-w-xs p-6 rounded-lg shadow-lg relative">
                        <div className="flex justify-between">
                          <div className="text-white text-4xl flex  font-semibold mb-4">
                            <img
                              src={coinImg.src}
                              width={30}
                              height={28}
                              alt=""
                            />
                            {bounty.estimatedPrice}
                          </div>
                          <div>
                            <button className="bg-gray-700 rounded-full px-2 py-1">
                              open
                            </button>
                          </div>
                        </div>

                        <h3 className="text-xl font-semibold text-white mb-2">
                          {`${bounty.title.substring(0, 25)}...`}
                        </h3>

                        {/* Content with overflow handling */}
                        <p className="text-white mb-4 line-clamp-3">
                          {`${bounty.content.substring(0, 30)}...`}
                        </p>
                        <p className="mb-2">{bounty.bountyType}</p>
                          <p className="text-white mb-2">
                            {bounty?.applicants?.length} applicants
                          </p>
                      </div>
                    </div>
                 </Link>
                  )}
                </React.Fragment>
              ))}
            </div>
          ) : (
            "No Bounties yet."
          )}
          </>
    )
}

export default Bounty;