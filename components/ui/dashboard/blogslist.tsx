import { getPayloadClient } from "@/server/get-payload";
import React from "react";
import Link from "next/link";
import { Pencil, PlusCircle, Trash } from "lucide-react";
import { Each } from "@/components/each";

interface ItemsListProps {
  userId: string; // Assuming userProducts is the user ID
  title?: string;
}

const headers = ["Image", "Name", "Status", "Tags", "action"];

const BlogList: React.FC<ItemsListProps> = async ({ userId, title }) => {
  // Fetch data during SSR
  const payload = await getPayloadClient();

  const { docs: blogs }: any = await payload.find({
    collection: "blogs",
    where: {
      user: {
        equals: userId,
      },
      status: {
        equals: "approved",
      },
    },
  });
  //   console.log("blogs", blogs);
  return (
    <div className="relative ">
      {title && (
        <h3 className="text-base md:text-3xl font-bold text-white mb-5">
          {title}
        </h3>
      )}

      {blogs && blogs.length > 0 ? (
        <table className="w-full text-sm text-left rtl:text-right border-1">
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
              of={blogs}
              render={(data: any, index: any) => (
                <tr
                  key={data.id}
                  className={
                    index % 2 === 1
                      ? "bg-gradient-to-br from-black/[0.3] via-black/[0.1] to-black/[0.4]"
                      : ""
                  } // Apply gradient class for odd rows (0-based index)
                >
                  <td className="px-6 py-1">
                    <Link href={`/blog/${data?.slug}`}>
                      <img
                        src={
                          data.images?.[0]?.image?.url ||
                          "/placeholder-image.jpg"
                        } // Fallback to placeholder
                        alt={data.title || "Unnamed Product"}
                        className="h-12 w-16 object-cover rounded-lg"
                      />
                    </Link>
                  </td>
                  <td className="px-6 py-1 text-base text-white font-semibold">
                    <Link href={`/blog/${data?.slug}`}>
                      {data.title
                        ? data.title.split(" ").slice(0, 3).join(" ") +
                          (data.title.split(" ").length > 3 ? " ..." : "")
                        : "No Name Available"}
                    </Link>
                  </td>
                  <td className="px-6 py-1 text-base font-semibold">
                    {data.status || "Uncategorized"}
                  </td>

                  <td className="px-6 py-1 text-base font-semibold">
                    {data.tags}
                  </td>
                  <td className="px-6 py-1 text-base font-semibold">
                    <div className="flex gap-2">
                      <Link href="/createblogs">
                        <Pencil className="text-white h-5 w-5" />
                      </Link>
                      <Link href="/createblogs">
                        <Trash className="text-white h-5 w-5" />
                      </Link>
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
            No blogs available. Create your first blog!
          </p>
          <Link
            href="/createblog" // Adjust this URL to your "create new blog" page
            className="flex items-center gap-2 text-white bg-blue-600 px-4 py-2 rounded-lg hover:bg-blue-700"
          >
            <PlusCircle className="w-5 h-5" />
            Create New Blog
          </Link>
        </div>
      )}
    </div>
  );
};

export default BlogList;
