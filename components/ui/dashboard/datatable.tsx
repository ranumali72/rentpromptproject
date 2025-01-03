import { getPayloadClient } from "@/server/get-payload";
import React from "react";

interface ItemsListProps {
  userId: string;
  title?: string;
}

const headers = ["Type", "Approved", "Pending", "Denied"];

const DataTable: React.FC<ItemsListProps> = async ({ userId, title }) => {
  const payload = await getPayloadClient();

  // Helper function to count items by status
  const countByStatus = async (collectionName: string, statusField: string) => {
    const approved = await payload.count({
      collection: collectionName,
      where: {
        user: {
          equals: userId,
        },
        [statusField]: {
          equals: "approved",
        },
      },
    });

    const pending = await payload.count({
      collection: collectionName,
      where: {
        user: {
          equals: userId,
        },
        [statusField]: {
          equals: "pending",
        },
      },
    });

    const denied = await payload.count({
      collection: collectionName,
      where: {
        user: {
          equals: userId,
        },
        [statusField]: {
          equals: "denied",
        },
      },
    });

    return {
      approved: approved.totalDocs, // Extract totalDocs
      pending: pending.totalDocs, // Extract totalDocs
      denied: denied.totalDocs, // Extract totalDocs
    };
  };

  // Count statuses for each collection
  const productCounts = await countByStatus("products", "approvedForSale");
  const bountyCounts = await countByStatus("bounties", "status");
  const blogCounts = await countByStatus("blogs", "status");

  return (
    <div className="relative overflow-x-hidden">
      {title && (
        <h3 className="text-base md:text-3xl font-bold text-white mb-5">
          {title}
        </h3>
      )}

      <table className="w-full text-sm text-left rtl:text-right border-collapse">
        <thead className="text-xs uppercase bg-gradient-to-br from-black/[0.3] via-black/[0.1] to-black/[0.4] rounded-lg">
          <tr>
            {headers.map((header, index) => (
              <th key={index} className="px-6 py-3 text-base">
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          <tr className="uppercase">
            <td className="px-6 py-3 font-semibold">Products</td>
            <td className="px-6 py-3">{productCounts.approved}</td>
            <td className="px-6 py-3">{productCounts.pending}</td>
            <td className="px-6 py-3">{productCounts.denied}</td>
          </tr>
          <tr className="uppercase bg-gradient-to-br from-black/[0.3] via-black/[0.1] to-black/[0.4]">
            <td className="px-6 py-3 font-semibold ">Bounties</td>
            <td className="px-6 py-3 ">{bountyCounts.approved}</td>
            <td className="px-6 py-3 ">{bountyCounts.pending}</td>
            <td className="px-6 py-3 ">{bountyCounts.denied}</td>
          </tr>
          <tr className="uppercase">
            <td className="px-6 py-3 font-semibold">Blogs</td>
            <td className="px-6 py-3">{blogCounts.approved}</td>
            <td className="px-6 py-3">{blogCounts.pending}</td>
            <td className="px-6 py-3">{blogCounts.denied}</td>
          </tr>
        </tbody>
      </table>
    </div>
  );
};

export default DataTable;
