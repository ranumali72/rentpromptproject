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
    <div className="relative overflow-x-hidden mt-10">
      {title && (
        <h3 className="text-base md:text-3xl font-bold text-white mb-5">
          {title}
        </h3>
      )}

      {bounties && bounties.length > 0 ? (
        <section className="py-2 px-2 w-[90%] mx-auto">
          <div className="grid gap-4">
            {bounties.map((data: any, index: any) => (
              <article
                key={data.id}
                className="md:flex items-center bg-gray-900 rounded-lg shadow-lg overflow-hidden "
              >
                <div className="md:w-1/4">
                  <img
                    src={
                      "https://ideas.darden.virginia.edu/sites/default/files/styles/full_width_1024px_5_3_/public/2024-09/AI%20ART%20ITA.jpg?itok=CIaF2iIX"
                    }
                    alt={data.title || "Unnamed Blog"}
                    className="object-cover w-full md:h-56 h-full md:p-0 p-1"
                  />
                </div>
                <div className="md:w-3/4 p-5 text-white">
                  <div className="flex justify-between text-xs text-gray-400 mb-1">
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
                      <div className="hidden group-focus-within:block absolute right-0 mt-2 w-32 bg-gray-800 rounded-lg shadow-lg">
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
                  <h2 className="text-lg font-semibold mb-2 break-all whitespace-normal">
                    <Link href={`/bounties/${data.slug}`}>
                      {data.title
                        ? `${data.title.substring(0, 45)}...`
                        : "No title Available"}
                    </Link>
                  </h2>
                  <p className="text-sm text-gray-300 mb-2 break-all whitespace-normal">
                    {data.content
                      ? `${data.content.substring(0, 250)}...`
                      : "No content Available"}
                  </p>
                  <div className="flex items-center gap-1 items-centertext-base font-medium text-gray-400 mb-2 ">
                    <div>$</div>
                    <p> {data.estimatedPrice}</p>
                  </div>
                  <div className="flex items-center justify-between gap-2 text-gray-400">
                    <div className="text-sm font-medium mt-2">
                      <Badge className=" bg-indigo-300 rounded-lg">
                        {data.status || "Unknown status"}
                      </Badge>
                    </div>
                    <Badge className=" bg-indigo-300 rounded-lg">
                      {data.bountyType || "Unknown bountyType"}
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
