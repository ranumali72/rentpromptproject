"use client";
import { getPayloadClient } from "@/server/get-payload";
import React, { useEffect, useRef } from "react";
import Link from "next/link";
import { Pencil, PlusCircle, Trash } from "lucide-react";
import { Each } from "@/components/each";
import { toast } from "sonner";
import ActionBtn from "./actionbtn";
import coinImage from "../../../public/img/coin-png.png";
import { Badge } from "@/components/ui/badge";
import { DotsHorizontalIcon } from "@heroicons/react/outline";
import CreateNew from "./createnew";
import InfiniteScrollList from "./InfiniteScrollList";

const headers = ["Image", "Name", "Category", "Status", "Price", "Actions"];

const ProductsList = ({
  initialProducts,
  totalDocs,
  userId,
  title,
  limit,
}: {
  initialProducts?: any[];
  totalDocs?: number;
  userId: string;
  title?: string;
  limit: number;
}) => {
  const [products, setProducts] = React.useState(initialProducts);

  const fetchProducts = async (page: number) => {
    const res = await fetch(`/api/products?userId=${userId}&page=${page}`);
    const data = await res.json();
    return { items: data.docs, total: data.totalDocs };
  };

  const renderProduct = (data: any) => (
    <article
      key={data.id}
      className="md:flex items-center bg-dash-foreground rounded-lg shadow-lg overflow-hidden "
    >
      {/* Left Image Section */}
      <div className="md:w-1/4">
        {" "}
        {/* Reduced width for the image */}
        <img
          src={data.images?.[0]?.image?.url || "/placeholder-image.jpg"}
          alt={data.title || "Unnamed Blog"}
          className="object-cover w-full md:h-56 h-full md:p-0 p-1"
        />
      </div>
      {/* Right Content Section */}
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
                href={`/dashboard/createproducts?Id=${data.id}`}
                className="flex items-center p-2 hover:bg-gray-700 rounded-t-lg"
              >
                <Pencil className="text-gray-400 h-4 w-4 mr-2" />
                Edit
              </Link>

              <div className="flex items-center space-x-2 p-2 hover:bg-gray-700 rounded-b-lg">
                <Trash className="text-gray-400 h-4 w-4 " />
                <ActionBtn
                  slug={data.id}
                  collectionName="products"
                  className="flex items-center "
                />
              </div>
            </div>
          </div>
        </div>
        <h2 className="text-lg font-semibold mb-2 break-all whitespace-normal">
          <Link href={`/product/${data.slug}`}>
            {data.name
              ? `${data.name.substring(0, 45)}...`
              : "No name Available"}
          </Link>
        </h2>
        <p className="text-sm text-gray-300 mb-2 break-all whitespace-normal">
          {data.description
            ? `${data.description.substring(0, 250)}...`
            : "No description Available"}
        </p>
        <div className="flex items-center gap-1 items-centertext-base font-medium text-gray-400 mb-2 ">
          <div>
            <img src={coinImage.src} alt="" className="h-5 w-5" />
          </div>
          <p> {data.price}</p>
        </div>
        <div className="flex items-center justify-between gap-2 text-gray-400">
          <div className="text-sm font-medium mt-2">
            {data.category && (
              <Badge className=" bg-indigo-300 rounded-lg cursor-default">
                {data.category || "Unknown category"}
              </Badge>
            )}
          </div>
          {data.product_type && (
            <Badge className=" bg-indigo-300 rounded-lg cursor-default">
              {data.product_type || "Unknown product_type"}
            </Badge>
          )}
        </div>
      </div>
    </article>
  );
  return (
    <div className="relative overflow-x-hidden">
      {products.length === 0 ? (
        <CreateNew
          messg="No products available. Create your first products!"
          link="createproducts"
          moduleName="Products"
        />
      ) : (
        <InfiniteScrollList
          fetchData={fetchProducts}
          renderItem={renderProduct}
          initialItems={initialProducts}
          totalItems={totalDocs}
        />
      )}
    </div>
  );
};

export default ProductsList;
