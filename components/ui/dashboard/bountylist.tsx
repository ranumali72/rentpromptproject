import { getPayloadClient } from "@/server/get-payload";
import React from "react";
import Link from "next/link";
import { Pencil, PlusCircle, Trash } from "lucide-react";
import { Each } from "@/components/each";
import ActionBtn from "./actionbtn";
import { Badge } from "@/components/ui/badge";
import { DotsHorizontalIcon } from "@heroicons/react/outline";
import coinImage from "../../../public/img/coin-png.png";

interface ItemsListProps {
  userId: string; // Assuming userProducts is the user ID
  title?: string;
}

// const headers = ["Name", "Bounty Type", "Status", "Price", , "Actions"];

const BountyList: React.FC<ItemsListProps> = async ({ userId, title }) => {
  // Fetch data during SSR

  const payload = await getPayloadClient();
  // console.log("+++ userId +++", userId);
  const { docs: bounties }: any = await payload.find({
    collection: "bounties",
    where: {
      user: {
        equals: userId,
      },
    },
    depth: 1,
  });

  // console.log("Fetched bounties: ", bounties);

  return (
    <div className="relative overflow-x-hidden">
      {/* {title && (
        <h3 className="text-base md:text-3xl font-bold text-white mb-5">
          {title}
        </h3>
      )} */}

      {bounties && bounties.length > 0 ? (
        <section className=" ">
          <div className="grid gap-4">
            {bounties.map((data: any, index: any) => (
              <article
                key={data.id}
                className="md:flex items-center bg-dash-foreground rounded-lg shadow-lg overflow-hidden w-full mx-auto"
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
                    <div className="relative group">
                      <button className="p-2 text-gray-400 hover:bg-gray-800 rounded-full focus:outline-none">
                        <DotsHorizontalIcon className="h-5 w-5 text-gray-400" />
                      </button>
                      <div className="hidden group-focus-within:block absolute right-0 mt-2 w-32 bg-gray-800 rounded-lg shadow-lg z-10">
                        <Link
                          href={`/dashboard/createbounty?Id=${data?.id}`}
                          className="flex items-center p-2 hover:bg-gray-700 rounded-t-lg"
                        >
                          <Pencil className="text-gray-400 h-4 w-4 mr-2" />
                          Edit
                        </Link>
                        <div className="flex items-center space-x-2 p-2 hover:bg-gray-700 rounded-b-lg">
                          <Trash className="text-gray-400 h-4 w-4 " />
                          <ActionBtn
                            slug={data.id}
                            collectionName="bounties"
                            className="flex items-center "
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Title Section */}
                  <div className="flex items-center gap-1 text-2xl font-medium">
                      <div>
                        <img src={coinImage.src} alt="" className="h-6 w-6" />
                      </div>
                      <p>{data.estimatedPrice}</p>
                    </div>
                  <h2 className="text-lg font-semibold mb-2 break-all  whitespace-normal">
                    <Link href={`/bounties/${data.slug}`}>
                      {data.title
                        ? `${data.title.substring(0, 100)}...`
                        : "No Title Available"}
                    </Link>
                  </h2>

                  {/* Content Section */}
                  <p className="text-sm text-gray-300 mb-3 break-all  whitespace-normal">
                    {data.content
                      ? `${data.content.substring(0, 500)}...`
                      : "No Content Available"}
                  </p>

                  {/* Price and Status Section */}
                  <div className="flex items-center justify-between text-gray-400">
                      <Badge className="bg-indigo-500 text-white px-3 py-1 rounded-md cursor-default">
                        {data.status || "Unknown Status"}
                      </Badge>
                      <Badge className="bg-indigo-500 text-white px-3 py-1 rounded-md cursor-default">
                        {data.bountyType || "Unknown BountyType"}
                      </Badge>
                    </div>
                  </div>
                
              </article>
            ))}
          </div>
        </section>
      ) : (
        <div className="flex flex-col items-center justify-center gap-4 p-6 border-2 border-dotted border-gray-400 rounded-lg bg-black/[0.2]">
          <p className="text-base text-gray-300">
            No bounty available. Create your first bounty!
          </p>
          <Link
            href="/dashboard/createbounty" // Adjust this URL to your "create new blog" page
            className="flex items-center gap-2 text-white bg-blue-600 px-4 py-2 rounded-lg hover:bg-blue-700"
          >
            <PlusCircle className="w-5 h-5" />
            Create New Bounty
          </Link>
        </div>
      )}
    </div>
  );
};

export default BountyList;
