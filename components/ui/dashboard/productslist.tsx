import { getPayloadClient } from "@/server/get-payload";
import React from "react";
import Link from "next/link";
import { Pencil, PlusCircle, Trash } from "lucide-react";
import { Each } from "@/components/each";
import { toast } from "sonner";
import ActionBtn from "./actionbtn";
import coinImage from "../../../public/img/coin-png.png";

interface ItemsListProps {
  userId: string; // Assuming userProducts is the user ID
  title?: string;
  showMore?: string;
}

const headers = ["Image", "Name", "Category", "Status", "Price", "Actions"];

const ProductsList: React.FC<ItemsListProps> = async ({
  userId,
  title,
  showMore,
}) => {
  // Fetch data during SSR

  const payload = await getPayloadClient();

  const { docs: products, totalDocs }: any = await payload.find({
    collection: "products",
    where: {
      user: {
        equals: userId,
      },
      // approvedForSale: {
      //   equals: "approved",
      // },
    },
  });

  // console.log("==products==", products);

  return (
    <div className="relative overflow-x-hidden">
      {title && (
        <h3 className="text-base md:text-3xl font-bold text-white mb-5">
          {title}
        </h3>
      )}

      {products && products.length > 0 ? (
        <table className="w-full text-sm text-left rtl:text-right">
          <thead className="text-xs uppercase bg-gradient-to-br from-black/[0.3] via-black/[0.1] to-black/[0.4] rounded-lg">
            <tr>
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
              of={products}
              render={(product: any, index: number) => (
                <tr
                  key={product.id}
                  className={
                    index % 2 === 1
                      ? "bg-gradient-to-br from-black/[0.3] via-black/[0.1] to-black/[0.4]"
                      : ""
                  } // Apply gradient class for odd rows (0-based index)
                >
                  <td className="px-6 py-1">
                    <Link href="#">
                      <img
                        src={
                          product.images?.[0]?.image?.url ||
                          "/placeholder-image.jpg"
                        } // Fallback to placeholder
                        alt={product.name || "Unnamed Product"}
                        className="h-12 w-16 object-cover rounded-lg"
                      />
                    </Link>
                  </td>
                  <td className="px-6 py-1 text-base text-white font-semibold">
                    {product.name || "No Name Available"}
                  </td>
                  <td className="px-6 py-1 text-base ">
                    {product.category || "Uncategorized"}
                  </td>
                  <td className="px-6 py-1 text-base ">
                    {product.approvedForSale || "Uncategorized"}
                  </td>
                  {product.price ? (
                    <td className="px-6 py-1 text-base ">
                      <img
                        src={coinImage.src}
                        alt="Coin"
                        style={{ width: "25px", height: "25px" }}
                        className="inline mb-1  animate-bounce"
                        loading="lazy"
                      />
                      {product.price}
                    </td>
                  ) : (
                    <td className="px-6 py-1 text-base ">N/A</td>
                  )}
                  <td className="px-6 py-1 text-base ">
                    <div className="flex gap-2">
                      {/* <Link
                        href={`/dashboard/createproducts?Id=${product?.id}`}
                      >
                        <Pencil className="text-white h-5 w-5" />
                      </Link> */}
                      <Link
                        href={`/dashboard/createproducts?Id=${product?.id}`}
                        className="bg-blue-500 hover:bg-blue-600 text-white font-medium py-1 px-3 rounded flex items-center justify-center"
                      >
                        Edit
                      </Link>
                      <ActionBtn slug={product.id} collectionName="products"/>
                    </div>
                  </td>
                </tr>
              )}
            />
          </tbody>
        </table>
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
