import React from 'react';
import Link from 'next/link';
import { getPayloadClient } from "@/server/get-payload";
import { Bounty } from '@/server/payload-types';
import { Button } from '@/components/ui/button';
import BountyCard from '@/components/BountyCard';
import registerUser from '@/components/BountyCard';
import { ArrowLeft } from 'lucide-react';

interface PageProps {
    searchParams: {
      id: string,
    };
  }
  
  const BountyDetails = async ({ searchParams: { id } }: PageProps) => {
    const payload = await getPayloadClient();
    const bounty = await payload.findByID({
      collection: 'bounties',
      id: id,
    });
  
    if (!bounty) {
      return <p>Bounty not found</p>;
    }


  return (
<>         
     <div className='container w-3/4 mx-auto justify-center'>

    <button className='text-indigo-200 px-2 bg-indigo-700 py-2 my-4 rounded-lg shadow shadow-indigo-900'>
     <div className='flex items-center text-md font-bold'>
            <ArrowLeft />
            <p className=''>
              <Link href="/bounties">Back to All Bounties</Link>
            </p>
      </div>
      </button>
        
      <div>
        <span className="text-5xl font-extrabold px-4 mt-8">
               Earn  ₹{bounty.estimatedPrice}
        </span>
         <h1 className='text-4xl px-4'>{bounty.title}</h1>
      </div>
 
    <div className="flex justify-between items-center p-4 ">
      <p className="text-xl font-bold">Build by</p>
      <ul>
                  <li className="text-gray-300 text-sm list-disc">
                   {
                    (() => {
                      const createdAtDate = new Date(bounty.createdAt);
                      const currentDate = new Date();
                      const timeDifference = currentDate.getTime() - createdAtDate.getTime();
                      const daysDifference = Math.floor(timeDifference / (1000 * 3600 * 24));
                      if (daysDifference >= 7) {
                        const weeksDifference = Math.floor(daysDifference / 7);
                        return `${weeksDifference} week${weeksDifference > 1 ? 's' : ''} ago`;
                      } else {
                        return `${daysDifference} day${daysDifference > 1 ? 's' : ''} ago`;
                      }
                    })()
                   } 
                  </li>
                </ul>
       <div className="flex gap-2">
      {/*  <button className="bg-indigo-700 text-white px-4 py-2 rounded hover:bg-blue-600">Apply</button>
        <button onClick={registerUser}
                className=" bg-indigo-900 px-2 py-1 rounded-full text-sm hover:bg-indigo-800">
                  {
                    isApplied ? "Applied" : "Apply"
                  }
                </button>       */}
        <button className="bg-indigo-700 text-white px-4 py-2 rounded">Discuss</button>
        <button className="bg-indigo-700 text-white px-4 py-2 rounded">Share</button>
      </div>
    </div>
       
    <div className="p-4">
      <h1 className="text-xl font-bold">Information</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 justify-center gap-4">
        {/* APPLICANTS */}
        <div className="text-center bg-indigo-900 border border-cyan-500 rounded-lg shadow shadow-indigo-900">
          <div className="py-4">
            <h1 className="text-lg font-bold">APPLICANTS</h1>
            <p>14</p>
          </div>
        </div>
        {/* TIME */}
        <div className="text-center bg-indigo-900 border border-cyan-500 rounded-lg shadow shadow-indigo-900">
          <div className="py-4">
            <h1 className="text-lg font-bold">TIME</h1>
            <p>7 DAYS LEFT </p>
          </div>
        </div>
        {/* EXPERIENCE */}
        <div className="text-center bg-indigo-900 border border-cyan-500 rounded-lg shadow shadow-indigo-900">
          <div className="py-4">
            <h1 className="text-lg font-bold">EXPERIENCE</h1>
            <p>14 bounties completed</p>
          </div>
        </div>
      </div>
      {/* BOUNTY DESCRIPTION */}
      <div className="border border-cyan-500 rounded-lg px-8 w-full my-4 bg-indigo-900">
        <div className="py-4">
          <h1 className="text-xl font-bold py-4">BOUNTY DESCRIPTION</h1>
          <h3 className="py-2 font-bold">Requirements:</h3>
          <p className="text-indigo-200">{bounty.content}</p>
          <h3 className="py-2 font-bold">Type: {bounty.bountyType} </h3>
        </div>
      </div>
    </div></div>

    

    </>
  );
};

export default BountyDetails;
