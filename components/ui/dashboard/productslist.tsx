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

const headers = ["Image", "Name", "Category", "Status", "Price", "Actions"];

const ProductsList = ({
  initialProducts,
  totalDocs,
  userId,
  title,
  limit,
}: {
  initialProducts: any[];
  totalDocs: number;
  userId: string;
  title?: string;
  limit: number;
}) => {
  const [products, setProducts] = React.useState(initialProducts);
  const [page, setPage] = React.useState(1);
  const [loading, setLoading] = React.useState(false);
  const hasMore = products.length < totalDocs;
  const loaderRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => entry.isIntersecting && hasMore && !loading && loadMore(),
      { rootMargin: "200px" }
    );
    const loader = loaderRef.current;
    if (loader) observer.observe(loader);
    return () => loader && observer.unobserve(loader);
  }, [loaderRef, hasMore, loading]);

  const loadMore = async () => {
    setLoading(true);
    const res = await fetch(
      `/api/products?userId=${userId}&page=${page + 1}&limit=${limit}`
    );
    const data = await res.json();
    setProducts((prev) => [...prev, ...data?.docs]);
    setPage((prev) => prev + 1);
    setLoading(false);
  };
  // console.log("==products==", products);

  return (
    <div className="relative overflow-x-hidden">
      {title && (
        <h3 className="text-base md:text-3xl font-bold text-white mb-5">
          {title}
        </h3>
      )}

      {products.length > 0 ? (
        <section className="py-2 px-4 md:px-6 w-full mx-auto">
          <div className="grid gap-4">
            {" "}
            {/* Reduced gap for a more compact layout */}
            {products.map((data: any, index: any) => (
              <article
                key={data.id}
                className="md:flex items-center bg-dash-foreground rounded-lg shadow-lg overflow-hidden "
              >
                {/* Left Image Section */}
                <div className="md:w-1/4">
                  {" "}
                  {/* Reduced width for the image */}
                  <img
                    src={
                      data.images?.[0]?.image?.url || "/placeholder-image.jpg"
                    }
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
                      <button className="p-2 text-white hover:bg-indigo-700 rounded-full focus:outline-none">
                        <DotsHorizontalIcon className="h-5 w-5 text-white" />
                      </button>
                      <div className="hidden group-focus-within:block absolute right-0 mt-2 w-32 bg-indigo-600 rounded-lg shadow-lg">
                        <Link
                          href={`/dashboard/createproducts?Id=${data.id}`}
                          className="flex items-center text-white p-2 hover:bg-indigo-700 rounded-t-lg"
                        >
                          <Pencil className=" h-4 w-4 mr-2" />
                          Edit
                        </Link>

                        <div className="flex items-center text-white space-x-2 p-2 hover:bg-indigo-700 rounded-b-lg">
                          <Trash className=" h-4 w-4 " />
                          <ActionBtn
                            slug={data.id}
                            collectionName="products"
                            className="flex items-center"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                  <h2 className="text-lg font-semibold mb-2 break-all whitespace-normal">

                    {/* <Link href={`/product/${data.slug}`}> */}

                      {data.name
                        ? `${data.name.substring(0, 45)}...`
                        : "No name Available"}
                    {/* </Link> */}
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
            ))}
          </div>

          <div ref={loaderRef} className="mt-5 text-center">
            {loading && <p>Loading...</p>}
          </div>
        </section>
      ) : (
        <div className="container mt-5 px-4 flex flex-col items-center justify-center gap-4 p-6 border-2 border-dotted border-gray-400 rounded-lg bg-black/[0.2]">
          {/* <img
          src="/create-blog-placeholder.png" // Replace this with your "create blog" image URL
          alt="Create New Blog"
          className="h-24 w-24 object-cover"
        /> */}
          <p className="text-base text-gray-300">
            No products available. Create your first product!
          </p>
          <Link
            href="/createbounty" // Adjust this URL to your "create new blog" page
            className="flex items-center gap-2 text-white bg-blue-600 px-4 py-2 rounded-lg hover:bg-blue-700"
          >
            <PlusCircle className="w-5 h-5" />
            Create New Product
          </Link>
        </div>
      )}
    </div>
  );
};

export default ProductsList;
