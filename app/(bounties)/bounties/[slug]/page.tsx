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
import axios from "axios";
import BountyShareButton from "@/components/BountyShareButton";
import Loader from "@/components/Loader";
import { cookies } from "next/headers"
import { getServerSideUser } from "../../../../lib/payload-utils";
import Container from "@/components/ui/container";
import userIcon from "@/public/img/6c4457344663501.647c92db82cef-1-1024x1024.jpg";
import ReactMarkdown from 'react-markdown';

interface PageProps {
  searchParams: {
    id: string;
  };
  onEdit: any;
}

const Page = async (args) => {
  const {
    searchParams: { id },
    onEdit,
  } = args;

  const nextCookies = cookies()
    const { user } = await getServerSideUser(nextCookies)

  const payload = await getPayloadClient();
  const bounty:any = await payload.findByID({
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

  const bountyUser = bounty.user as User;
  const userName =
  bountyUser && typeof bountyUser !== "string"
      ? bountyUser.email.split("@")[0]
      : "Anonymous";

  const userImage = (bounty?.user as any)?.profileImage?.url;
    
  const Expired = (date) => {
    return currentDate > completionDate;
  };

  const applicant = bounty.applicants as string;


  return (
    <>
    <Loader />
      <div className='w-11/12 md:w-9/12 md:mt-20  mx-auto justify-center'>
      <Link href="/bounties">
        <button className='text-indigo-200 px-2 bg-indigo-700 py-2 my-4 rounded-lg shadow shadow-indigo-900'>
          <div className='flex items-center text-md font-bold'>
            <ArrowLeft />
            <p className=''>
             Back to All Bounties
            </p>
          </div>
        </button>
        </Link>

        <div className="pt-8 md:pt-12">
          <span className="text-4xl md:text-5xl font-extrabold mt-8 flex items-center">
            Earn {bounty.estimatedPrice as number}{" "}
            <img
              src={coinImage.src}
              alt="Coin"
              className="w-8 h-9 md:w-11 md:h-12"
            />
          </span>
          <h1 className="text-3xl py-2 mt-2 md:text-4xl">{bounty.title as string}</h1>
        </div>

        <div className="flex flex-col md:flex-row md:justify-between md:items-center py-4 gap-1 md:space-y-0 md:space-x-4">
        <div className='flex gap-1 items-center'>
          {/* <UserCircleIcon className='h-6 w-6 md:w-10 md:h-10' />  */}
          <UserCircleIcon size={25} /> 
          {/* <img src={userImage ?? userIcon} /> */}

          <Link href={`/users/${bounty?.user?.id}`}>
          <p className="text-lg md:text-lg text-gray-300 font-bold"> {userName}</p>
          </Link> 
          </div>
          <ul>
            <li className="text-gray-300 text-sm md:text-lg md:font-bold md:list-disc">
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
        <div className="flex gap-2 mt-3 md:0">
          <button className=" bg-indigo-700 text-white px-2 py-2 hover:bg-white hover:text-indigo-900 rounded">
            <Link href={"https://discord.gg/kPkYbzMvN3"}  target="_blank" rel="noreferrer">
              <span className="sr-only"> Discord </span>
              <Users size={20} /> 
            </Link>
          </button>
          
          <BountyShareButton /> 
          <p className="text-lg text-indigo-200">
            {isExpired ? " " : ``}
            </p>
            {!isExpired ? (
                  <ApplyBounty 
                    bounty={bounty} 
                    index={0} 
                    user={user} 
                    bountyStatus={''} 
                    // onDelete={function (id: string): void {
                    //   throw new Error('Function not implemented.');
                    // } } 
                    //handleEdit={undefined}           
                  />  
                  ) 
                  : ``
            } 
              {/* <ApplyBounty 
                    bounty={bounty} 
                    index={0} 
                    user={null} 
                    bountyStatus={''} 
                    // onDelete={function (id: string): void {
                    //   throw new Error('Function not implemented.');
                    // } } 
                    //handleEdit={undefined}           
                  />   */}

          </div>
        </div>
        <div className="py-4">
          <h1 className="text-xl font-bold mb-1">Information :</h1>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 justify-center gap-4">
            {/* APPLICANTS */}
            <div className="text-center bg-gradient-to-r from-indigo-900 to-indigo-600 border border-cyan-200 rounded-lg shadow shadow-indigo-900">
              <div className="py-2">
                <h1 className="text-lg font-bold pb-1 ">APPLICANTS</h1>
                {/* <p className='text-lg mb-2'> {bounty.applicants?.length} Applied </p> */}
                <p className="text-lg text-indigo-200 ">
                  {applicant.length !== 0
                    ? `${applicant.length} Applied`
                    : "No applicants"}
                </p>
              </div>
            </div>
            {/* TIME */}
            <div className="text-center bg-gradient-to-l from-indigo-900 to-indigo-600 border border-cyan-200 rounded-lg shadow shadow-indigo-900">
              <div className="py-2">
                <h1 className="text-lg font-bold pb-1">TIME</h1>
                <div className="flex flex-wrap justify-center ">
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
          <div className="border border-cyan-200 rounded-lg p-3 md:p-6 flex flex-col gap-2 md:gap-4  w-full my-4 bg-indigo-900 to-indigo-700">
            
              <h1 className="text-xl font-bold ">BOUNTY DESCRIPTION</h1>
              <h3 className=" font-bold">Requirements:</h3>
              <p className="text-indigo-200 md:-mt-2">
              <ReactMarkdown>{bounty.content as string}</ReactMarkdown>
              </p>
              <h3 className=" font-bold">
                Type: {bounty.bountyType as string}{" "}
              </h3>
            
          </div>
        </div>
      </div>
    </>
  );
};

export default Page;
