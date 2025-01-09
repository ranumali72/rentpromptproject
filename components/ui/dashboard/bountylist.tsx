import { getPayloadClient } from "@/server/get-payload";
import React from "react";
import Link from "next/link";
import { Pencil, PlusCircle, Trash } from "lucide-react";
import { Each } from "@/components/each";
import ActionBtn from "./actionbtn";

interface ItemsListProps {
  userId: string; // Assuming userProducts is the user ID
  title?: string;
}

const headers = [ "Name","Bounty Type", "Status", "Price", , "Actions"];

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
        <table className="w-full text-sm text-left rtl:text-right">
          <thead className="text-xs uppercase bg-gradient-to-br from-black/[0.3] via-black/[0.1] to-black/[0.4] rounded-lg">
            <tr>
              {/* {headers.map((header, index) => (
                <th key={index} className="px-6 py-3 text-base">
                  {header}
                </th>
              ))} */}
              <Each
                of={headers}
                render={(header, index) => (
                  <th key={index} className="px-6 py-3 text-base">
                    {header}
                  </th>
                )}
              />
            </tr>
          </thead>
          <tbody>
            <Each
              of={bounties}
              render={(data: any, index: any) => (
                <tr
                  key={data.id}
                  className={
                    index % 2 === 1
                      ? "bg-gradient-to-br from-black/[0.3] via-black/[0.1] to-black/[0.4]"
                      : ""
                  } // Apply gradient class for odd rows (0-based index)
                >
                  <td className="px-6 py-1 text-base text-white font-semibold capitalize">
                    {data.title || "No Name Available"}
                  </td>
                  <td className="px-6 py-1 capitalize">
                    {data.bountyType || "No Name Available"}
                  </td>

                  <td className="px-6 py-1 text-base font-semibold">
                    {data.status || "Uncategorized"}
                  </td>
                  <td className="px-6 py-1 text-base font-semibold">
                    {data.estimatedPrice || "Uncategorized"}
                  </td>
                  <td className="px-6 py-1 text-base ">
                    <div className="flex gap-2">
                      {/* <Link
                        href={`/dashboard/createproducts?Id=${product?.id}`}
                      >
                        <Pencil className="text-white h-5 w-5" />
                      </Link> */}
                      <Link
                        href={`/dashboard/createbounty?Id=${data?.id}`}
                        className="bg-blue-500 hover:bg-blue-600 text-white font-medium py-1 px-3 rounded flex items-center justify-center"
                      >
                        Edit
                      </Link>
                      <ActionBtn slug={data.id} collectionName="bounties" />
                    </div>
                  </td>
                </tr>
              )}
            />
          </tbody>
        </table>
      ) : (
        <div className="flex flex-col items-center justify-center gap-4 p-6 border-2 border-dotted border-gray-400 rounded-lg bg-black/[0.2]">
          {/* <img
          src="/create-blog-placeholder.png" // Replace this with your "create blog" image URL
          alt="Create New Blog"
          className="h-24 w-24 object-cover"
        /> */}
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
