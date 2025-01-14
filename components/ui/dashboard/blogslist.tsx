import { getPayloadClient } from "@/server/get-payload";
import React from "react";
import Link from "next/link";
import { Pencil, PlusCircle, Trash } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { DotsHorizontalIcon } from "@heroicons/react/outline";
import ActionBtn from "./actionbtn";

interface ItemsListProps {
  userId: string;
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
  // console.log("blogs", blogs);
  return (
    <div className="relative ">
      {title && (
        <h3 className="text-base md:text-3xl font-bold text-white mb-5">
          {title}
        </h3>
      )}

      {blogs && blogs.length > 0 ? (
        <section className="py-2 mx-auto">
          <div className="grid gap-4">
            {" "}
            {/* Reduced gap for a more compact layout */}
            {blogs.map((data: any, index: any) => (
              <article
                key={data.id}
                className="md:flex items-center bg-[#111D45] rounded-lg shadow-lg overflow-hidden "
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
                      <button className="p-2 text-white hover:bg-indigo-700  hover:bg-dash rounded-full focus:outline-none">
                        <DotsHorizontalIcon className="h-5 w-5 text-white" />
                      </button>
                      <div className="hidden group-focus-within:block absolute bg-indigo-800 right-0 mt-2 w-24 bg-dash rounded-lg shadow-lg">
                        <Link
                          href={`/dashboard/createblogs?Id=${data?.id}`}
                          className="flex items-center text-white  p-2 hover:bg-indigo-700  rounded-t-lg"
                        >
                          <Pencil className="h-4 w-4 mr-2" />
                          Edit
                        </Link>
                        <div className="flex items-center text-white space-x-2 p-2 hover:bg-indigo-700  rounded-b-lg">
                          <Trash className=" h-4 w-4 " />
                          <ActionBtn
                            slug={data.id}
                            collectionName="blogs"
                            className="flex items-center "
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                  <h2 className="text-lg font-semibold mb-2 break-all whitespace-normal">
                    <Link href={`/blog/${data.slug}`}>
                      {data.title
                        ? `${data.title.substring(0, 45)}...`
                        : "No title Available"}
                    </Link>
                  </h2>
                  <p className="text-sm text-gray-300 mb-2 break-all whitespace-normal">
                    {data.content
                      ? `${data.content.substring(0, 250)}...`
                      : "No Content Available"}
                  </p>
                  <div className="text-sm font-medium text-gray-400 mb-2 ">
                    {" "}
                    Reading time: {data.time} mins
                  </div>
                  <div className="flex items-center justify-between gap-2 text-gray-400">
                    <div className="text-sm font-medium mt-2">
                      <Badge className=" bg-indigo-300 rounded-lg cursor-default">
                        {data.tags || "Unknown Tags"}
                      </Badge>
                    </div>
                    <Badge className=" bg-indigo-300 rounded-lg cursor-default">
                      {data.status || "Unknown Status"}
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
            No blogs available. Create your first blog!
          </p>
          <Link
            href="/createblogs"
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
