"use client";
import { getPayloadClient } from "@/server/get-payload";
import React, { useEffect, useState } from "react";
import Link from "next/link";
import { BellRing, Pencil, PlusCircle, Trash } from "lucide-react";
import { Each } from "@/components/each";
import ActionBtn from "./actionbtn";
import { Badge } from "@/components/ui/badge";
import { DotsHorizontalIcon } from "@heroicons/react/outline";
import coinImage from "../../../public/img/coin-png.png";
import CreateNew from "./createnew";
import InfiniteScrollList from "./InfiniteScrollList";
import { SpaceModal } from "@/components/SpaceModal";
import { useRouter } from "next/navigation";

interface ItemsListProps {
  userId: string;
  title?: string;
}

// const headers = ["Name", "Bounty Type", "Status", "Price", , "Actions"];

const BountyList = ({
  initialBounty,
  totalDocs,
  userId,
  title,
  limit,
}: {
  initialBounty?: any[];
  totalDocs?: number;
  userId: string;
  title?: string;
  limit: number;
}) => {
  const [bountyData, setBountyData] = React.useState(initialBounty);
  const [adminReview, setAdminReview] = useState(null);
  const router = useRouter();
  const handleBellClick = (e, review) => {
    e.stopPropagation();

    if (review) {
      setAdminReview(review); // Set selected review when clicked
    }
  };

  const closeModal = () => {
    setAdminReview(null); // Always set to null when modal closed
  };
  const fetchBounties = async (page: number) => {
    const res = await fetch(`/api/bounties?userId=${userId}&page=${page}`);
    const data = await res.json();
    return { items: data.docs, total: data.totalDocs };
  };

  useEffect(() => {
    fetchBounties;
  }, []);

  const getStatusColorClass = (status: string) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-500 hover:bg-yellow-600';
      case 'completed':
        return 'bg-green-500 hover:bg-green-600';
      case 'approved':
        return 'bg-blue-500 hover:bg-green-600';
      case 'rejected':
        return 'bg-red-500 hover:bg-red-600';
      case 'expired':
        return 'bg-orange-500 hover:bg-orange-600';
      default:
        return 'bg-indigo-500 hover:bg-indigo-600';
    }
  };

  const renderBounties = (data: any) => (
    <article
      key={data.id}
      className="md:flex items-center bg-dash-foreground rounded-lg shadow-lg overflow-hidden w-full mx-auto cursor-pointer"
      onClick={(e) => {
        const target = e.target as HTMLElement; // Cast to HTMLElement
        if (!target.closest(".prevent-navigation")) {
          router.push(`/bounties/${data.slug}`);
        }
      }}
    >
      <div className="p-4 text-white w-full">
        {/* Date and Menu Section */}
        <div className="flex justify-between items-center text-xs text-gray-400 mb-3">
          <div>
            {new Date(data.createdAt).toLocaleDateString("en-US", {
              year: "numeric",
              month: "long",
              day: "numeric",
            }) || "Unknown Date"}
          </div>
          <div className="flex gap-1 items-center">
               {data.adminReview && (
              <div
                className="cursor-pointer hover:bg-indigo-800 rounded-full p-2"
                // onClick={(e) => {
                //   e.stopPropagation();
                //   setAdminReview(data.adminReview|| null);
                // }}
                onClick={(e) => handleBellClick(e, data.adminReview)}
                // onClick={() => setAdminReview(!adminReview)}
              >
                <BellRing size={18} />
              </div>
            )}
            {data.status !== 'completed' &&
            <div className="relative group">
              <button className="p-2 text-white hover:bg-indigo-800 rounded-full focus:outline-none">
                <DotsHorizontalIcon
                  className="h-5 w-5 text-gray-400"
                  onClick={(e) => e.stopPropagation()}
                />
              </button>
              <div className="hidden group-focus-within:block absolute right-0 mt-2 w-32 bg-indigo-800 rounded-lg shadow-lg z-10">
                <Link
                  href={`/dashboard/create/bounty?Id=${data?.id}`}
                  className="flex items-center text-white p-2 hover:bg-indigo-700 rounded-t-lg"
                  onClick={(e) => e.stopPropagation()}
                >
                  <Pencil className="text-gray-400 h-4 w-4 mr-2" />
                  Edit
                </Link>
                {(data?.status === "pending" || data?.status === "denied") &&
                <div className="flex items-center text-white space-x-2 hover:bg-indigo-700 rounded-b-lg">
                  {/* <Trash className="text-gray-400 h-4 w-4 " /> */}
                  <ActionBtn
                    slug={data.id}
                    collectionName="bounties"
                    pageName="bountie"
                    className="flex items-center w-full gap-2 p-2"
                    onClick={(e) => e.stopPropagation()}
                  />
                </div>}
              </div>
            </div>}
          </div>
        </div>

        {/* Title Section */}
        <div className="flex items-center gap-1 text-2xl font-medium">
          <div>
            <img src={coinImage.src} alt="coin" className="h-6 w-6" />
          </div>
          <p>{data.estimatedPrice}</p>
        </div>
        <h2 className="text-lg font-semibold mb-2 break-all whitespace-normal capitalize">
          <Link href={`/bounties/${data.slug}`}>
            {data.title
              ? (data.title.length > 100 ? `${data.title.substring(0, 100) + "..."}` : data.title)
              : "No Title Available"}
          </Link>
        </h2>

        {/* Content Section */}
        <p className="text-sm text-gray-300 mb-3 break-all whitespace-normal">
          {data.content
            ? (data.content.length > 500 ? `${data.content.substring(0, 500) + "..."}` : data.content)
            : "No Content Available"}
        </p>

        {/* Price and Status Section */}
       <div className="flex items-center justify-between text-gray-400">
          <Badge
            className={`${getStatusColorClass(data.status)} text-gray-200 px-3 py-1 rounded-md cursor-default`}
          >
            {data.status ? data.status.charAt(0).toUpperCase() + data.status.slice(1) : "Unknown Status"}
          </Badge>
          <Badge className="bg-purple-500 hover:bg-purple-600 text-white px-3 py-1 rounded-md cursor-default">
            {data.bountyType ? data.bountyType.charAt(0).toUpperCase() + data.bountyType.slice(1) : "Unknown BountyType"}
          </Badge>
        </div>
      </div>
    </article>
  );

  return (
    <div className="relative overflow-x-hidden">
      {bountyData.length === 0 ? (
        <CreateNew
          messg="No bounty available. Create your first bounty!"
          link="create/bounty"
          moduleName="Bounty"
        />
      ) : (
        <InfiniteScrollList
          fetchData={fetchBounties}
          renderItem={renderBounties}
          initialItems={bountyData}
          totalItems={totalDocs}
        />
      )}

      <SpaceModal
        title="Admin Review "
        description="this bountie is not approved by admin..."
        isOpen={Boolean(adminReview)}
        // onClose={() => setAdminReview(null)}
        onClose={closeModal}
      >
        {adminReview}
      </SpaceModal>
    </div>
  );
};

export default BountyList;