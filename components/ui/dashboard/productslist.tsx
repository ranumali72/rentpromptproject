"use client";
import { getPayloadClient } from "@/server/get-payload";
import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { BellRing, Pencil, PlusCircle, Trash } from "lucide-react";
import { Each } from "@/components/each";
import { toast } from "sonner";
import ActionBtn from "./actionbtn";
import coinImage from "../../../public/img/coin-png.png";
import { Badge } from "@/components/ui/badge";
import { DotsHorizontalIcon } from "@heroicons/react/outline";
import CreateNew from "./createnew";
import InfiniteScrollList from "./InfiniteScrollList";
import { Button } from "react-day-picker";
import { SpaceModal } from "@/components/SpaceModal";
import ImageSlider from "@/components/ImageSlider";
import { useRouter } from "next/navigation";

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
  const [adminReview, setAdminReview] = useState(false);
  const router = useRouter();
  const fetchProducts = async (page: number) => {
    const res = await fetch(`/api/products?userId=${userId}&page=${page}`);
    const data = await res.json();
    return { items: data.docs, total: data.totalDocs };
  };
  const handleArrowClick = (e: React.MouseEvent) => {
    e.stopPropagation();
  };
  const renderProduct = (data: any) => (
    
    <article
      key={data.id}
      className="md:flex items-center bg-dash-foreground rounded-lg shadow-lg overflow-hidden md:h-60 mx-4 md:mx-6 cursor-pointer"
      //onClick={() => router.push(`/product/${data.slug}`)} // Navigate on click
      onClick={(e) => {
        const target = e.target as HTMLElement; // Cast to HTMLElement
        if (!target.closest(".prevent-navigation")) {
          router.push(`/product/${data.slug}`);
        }
      }}
    >
      {/* Left Image Section */}
      <div className="md:w-1/4 ">
        {" "}
        <div className="">
          {data?.images?.length > 0 ? (
            <ImageSlider
              urls={data.images
                .map((img: any) => img?.image?.url)
                .filter(Boolean)}
              onArrowClick={handleArrowClick}
            />
          ) : (
            <div>No images available</div> // Fallback if no images exist
          )}
        </div>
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
          <div className="flex gap-2 items-center">
            <div className="relative group">
              <button 
                className="p-2 text-white hover:bg-indigo-800 rounded-full focus:outline-none"
                onClick={(e) => e.stopPropagation()}
              >
                <DotsHorizontalIcon className="h-5 w-5 text-gray-400" />
              </button>
              <div className="hidden group-focus-within:block absolute right-0 mt-2 w-32 bg-indigo-800 rounded-lg shadow-lg">
                <Link
                  href={`/dashboard/create/product?Id=${data.id}`}
                  className="flex items-center text-white p-2 hover:bg-indigo-700 rounded-t-lg"
                  onClick={(e) => e.stopPropagation()}
                >
                  <Pencil className="text-gray-400 h-4 w-4 mr-2" />
                  Edit
                </Link>

                <div className="flex items-center text-white space-x-2 p-2 hover:bg-indigo-700 rounded-b-lg">
                <Trash className="text-gray-400 h-4" /> 
                  <ActionBtn
                    slug={data.id}
                    collectionName="products"
                    className="flex items-center .prevent-navigation w-full"
                    onClick={(e) => e.stopPropagation()}
                  />
                </div>
              </div>
            </div>
            {data.adminReview && (
              <div
                className="cursor-pointer"
                onClick={() => setAdminReview(!adminReview)}
              >
                <BellRing size={18} />
                <SpaceModal
                  title="Admin Review "
                  description="this product is not approved by admin..."
                  isOpen={adminReview}
                  onClose={() => setAdminReview(false)}
                >
                  {data.adminReview}
                </SpaceModal>
              </div>
            )}
          </div>
        </div>
        <h2 className="text-lg font-semibold mb-2 break-all whitespace-normal">
          {/* <Link href={`/product/${data.slug}`}> */}
            {data.name
              ? `${data.name.substring(0, 45)}...`
              : "No name Available"}
          {/* </Link> */}
          {/* {data.approvedForSale === "approved" ? (
            <Link href={`/product/${data.slug}`}>
              {data.name
                ? `${data.name.substring(0, 45)}...`
                : "No name Available"}
            </Link>
          ) : (
            <>
              {data.name
                ? `${data.name.substring(0, 45)}...`
                : "No name Available"}
            </>
          )} */}
        </h2>
        <p className="text-sm text-gray-300 mb-2 break-all whitespace-normal">
          {data.description
            ? `${data.description.substring(0, 250)}...`
            : "No description Available"}
        </p>
        <div className="flex justify-between gap-1 text-base font-medium text-gray-400 mb-2 ">
          <Badge className=" bg-indigo-300">
            <div>
              <img src={coinImage.src} alt="" className="h-5 w-5" />
            </div>
            <p className="pl-1 text-sm"> {data.price}</p>
          </Badge>
          <div className="flex items-center  gap-2 text-gray-400">
            {/* <div className="text-sm font-medium">
              {data.category && (
                <Badge className=" bg-indigo-300 rounded-lg cursor-default">
                  {data.category || "Unknown category"}
                </Badge>
              )}
            </div> */}
            <div>
              {data.product_type && (
                <Badge className=" bg-indigo-300 rounded-lg cursor-default">
                  {data.product_type || "Unknown product_type"}
                </Badge>
              )}
            </div>
          </div>
        </div>
      </div>
    </article>
  
  );


  return (
    <div className="relative overflow-x-hidden">
      {products.length === 0 ? (
        <CreateNew
          messg="No products available. Create your first products!"
          link="create/product"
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
