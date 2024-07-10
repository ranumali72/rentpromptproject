import React from "react";
import Link from "next/link";
import { getPayloadClient } from "@/server/get-payload";
import { Bounty, User } from "@/server/payload-types";
import { Button } from "@/components/ui/button";
import BountyCard from "@/components/BountyCard";
import registerUser from "@/components/BountyCard";
import { ArrowLeft, Send, Users, UserCircleIcon } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import Apply from "@/components/ApplyBounty";
import ApplyBounty from "@/components/ApplyBounty";
import coinImage from "../../../../public/img/coin-png.png";
import { toast } from "sonner";

// interface PageProps {
//   searchParams: {
//     id: string;
//   };
//   onEdit: any;
// }

const Page = async (args) => {
  const {
    searchParams: { id },
    onEdit,
  } = args;
  const payload = await getPayloadClient();
  const bounty = await payload.findByID({
    collection: "bounties",
    id: id,
  });

  if (!bounty) {
    return (
      <div>
        <p>Bounty not found</p>;
      </div>
    );
  }

  //opn/close bounty code
  const createdAtDate = new Date(bounty.createdAt as string);
  const currentDate = new Date();

  const calculateDaysLeft = () => {
    const completionDate = new Date(bounty.completionDate as string);
    const currentDate = new Date();
    const timeDiff = completionDate.getTime() - currentDate.getTime();
    const daysLeft = Math.ceil(timeDiff / (1000 * 60 * 60 * 24));
    return daysLeft;
  };

  const { createdAt, completionDate } = bounty;
  const daysLeft = calculateDaysLeft();
  const isExpired = daysLeft < 0;

  const user = bounty.user as User;
  const userName =
    user && typeof user !== "string"
      ? user.email.split("@")[0]
      : "Unknown User";

  const applicant = bounty.applicants as string;

  //test
  console.log("on edit on slug  page", onEdit);

  return (
    <>
      <div className="container w-3/4 mx-auto justify-center">
        <Link href="/bounties">
          <button className="text-indigo-200 px-2 bg-indigo-700 py-2 my-4 rounded-lg shadow shadow-indigo-900">
            <div className="flex items-center text-md font-bold">
              <ArrowLeft />
              <p className="">Back to All Bounties</p>
            </div>
          </button>
        </Link>

        <div className="pt-12">
          <span className="text-5xl font-extrabold px-4 mt-8 flex items-center">
            Earn {bounty.estimatedPrice as number}{" "}
            <img
              src={coinImage.src}
              alt="Coin"
              style={{ width: "45px", height: "50px" }}
            />
          </span>
          <h1 className="text-4xl px-4">{bounty.title as string}</h1>
        </div>

        <div className="flex justify-between items-center p-4 ">
          <div className="flex gap-1">
            <UserCircleIcon className="" size={30} />
            <p className="text-xl text-gray-300 font-bold"> {userName} </p>
          </div>
          <ul>
            <li className="text-gray-300 text-lg font-bold list-disc">
              {(() => {
                const createdAtDate = new Date(bounty.createdAt as Date);
                const currentDate = new Date();
                const timeDifference =
                  currentDate.getTime() - createdAtDate.getTime();
                const daysDifference = Math.floor(
                  timeDifference / (1000 * 3600 * 24)
                );
                if (daysDifference >= 7) {
                  const weeksDifference = Math.floor(daysDifference / 7);
                  return `Posted ${weeksDifference} week${
                    weeksDifference > 1 ? "s" : ""
                  } ago`;
                } else {
                  return `Posted ${daysDifference} day${
                    daysDifference > 1 ? "s" : ""
                  } ago`;
                }
              })()}
            </li>
          </ul>
          <div className="flex gap-2">
            <button className=" bg-indigo-700 text-white px-2 py-2 hover:bg-white hover:text-indigo-900 rounded">
              <Link
                href={
                  "https://discordapp.com/channels/1179720072370065428/1179724278736896050"
                }
              >
                <Users size={20} />
              </Link>
            </button>
            <ApplyBounty
              bounty={bounty}
              index={0}
              user={null}
              bountyStatus={""}
              onDelete={function (id: string): void {
                throw new Error("Function not implemented.");
              }}
              handleEdit={undefined}
            />
          </div>
        </div>
        <div className="p-4">
          <h1 className="text-xl font-bold">Information</h1>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 justify-center gap-4">
            {/* APPLICANTS */}
            <div className="text-center bg-gradient-to-r from-indigo-900 to-indigo-600 border border-cyan-200 rounded-lg shadow shadow-indigo-900">
              <div className="py-2">
                <h1 className="text-lg font-bold py-2 mt-2">APPLICANTS</h1>
                {/* <p className='text-lg mb-2'> {bounty.applicants?.length} Applied </p> */}
                <p className="text-lg text-indigo-200 mb-2">
                  {applicant.length !== 0
                    ? `${applicant.length} Applied`
                    : "No applicants"}
                </p>
              </div>
            </div>
            {/* TIME */}
            <div className="text-center bg-gradient-to-l from-indigo-900 to-indigo-600 border border-cyan-200 rounded-lg shadow shadow-indigo-900">
              <div className="py-2">
                <h1 className="text-lg font-bold py-2 mt-2">TIME</h1>
                <div className="flex flex-wrap justify-center mb-2">
                  <p className="text-lg text-indigo-200">
                    {isExpired ? "Expired" : ``}
                  </p>
                  {!isExpired && (
                    <p className="text-lg text-indigo-200">
                      {" "}
                      {daysLeft} Days Left
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>
          {/* BOUNTY DESCRIPTION */}
          <div className="border border-cyan-200 rounded-lg px-8 w-full my-4 bg-indigo-900 to-indigo-700">
            <div className="py-4">
              <h1 className="text-xl font-bold py-4">BOUNTY DESCRIPTION</h1>
              <h3 className="py-2 font-bold">Requirements:</h3>
              <p className="text-indigo-200">{bounty.content as string}</p>
              <h3 className="py-2 font-bold">
                Type: {bounty.bountyType as string}{" "}
              </h3>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Page;
