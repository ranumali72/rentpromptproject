// app/dashboard/blog/result/page.tsx
"use client";
export const dynamic = "force-dynamic";

import { Suspense } from "react";
import TopHeader from "@/components/ui/topheader";


// Client component that uses hooks
function BlogResultClient() {
  const { useSearchParams, useRouter } = require("next/navigation");
  const { useEffect, useState } = require("react");

  const searchParams = useSearchParams();
  const slug = searchParams?.get("slug");
  const router = useRouter();

  const [blog, setBlog] = useState(null);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);


  useEffect(() => {
    if (!slug) return;
    const fetchBlog = async () => {
      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/blogs/getBlogSlug/${slug}?depth=0`,
          { credentials: "include" }
        );
        if (res.ok) {
          const data = await res.json();
          // The API returns docs array, get the first blog
          const blogData = data?.docs?.[0];
          setBlog(blogData);
        }
      } catch (err) {
        console.error("Error fetching blog result:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchBlog();
  }, [slug]);

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/users/meapi`,
          { credentials: "include" }
        );
        if (response.ok) {
          const data = await response.json();
          setUser(data.data);
        }
      } catch (error) {
        console.error("Error fetching user data:", error);
      }
    };
    fetchUserData();
  }, []);


  if (loading) {
    return (
      <>
        <TopHeader user={user} title="Review" />
        <div className="flex flex-col items-center justify-center min-h-[calc(100vh-4rem)] py-10 px-4">
          <div className="w-full max-w-lg space-y-4 border p-4 rounded-xl">
            <div className="h-6 w-40 bg-gray-400 rounded-md animate-pulse" />
            <div className="h-4 w-3/4 bg-gray-400 rounded-md animate-pulse" />
            <div className="h-4 w-2/3 bg-gray-400 rounded-md animate-pulse" />
            <div className="h-32 w-full bg-gray-400 rounded-md animate-pulse" />
            <div className="flex gap-4 justify-center">
              <div className="h-10 w-28 bg-gray-400 rounded-lg animate-pulse" />
              <div className="h-10 w-28 bg-gray-400 rounded-lg animate-pulse" />
            </div>
          </div>
        </div>
      </>
    );
  }


  if (!blog) return <p className="text-center py-10">Blog not found.</p>;

  return (
    <>
      <TopHeader user={user} title="Review" />
      <div className="flex flex-col items-center justify-center min-h-[calc(100vh-4rem)] py-8 md:py-12 px-4 md:px-6">

      {blog.status === "approved" ? (
        <div className="border border-green-400 rounded-xl p-6 max-w-lg text-center shadow-md">
          <h2 className="text-2xl font-bold mb-3 text-green-600">🎉 Blog Approved!</h2>
          <p className="mb-4 whitespace-pre-wrap border-green-400">
            Your blog <strong>{blog.title}</strong> has been approved and is now live!
          </p>
          <div className="flex gap-4 justify-center">
            <button
              onClick={() => router.push("/dashboard/blogs")}
              className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700"
            >
              Go to listing
            </button>
            <button
              onClick={() => router.push(`/blog/${blog.slug}`)}
              className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700"
            >
              View Blog
            </button>
          </div>
        </div>
      ) : blog.status === "denied" ? (
        <div className="md:border rounded-xl md:p-6 max-w-lg text-center md:shadow-md whitespace-pre-wrap">
          <h2 className="text-xl md:text-2xl font-bold mb-3 text-red-700">❌ Blog Denied</h2>
          <p className="mb-4 text-red-400/60">
            Unfortunately, your blog <strong>{blog.title}</strong> was denied.
          </p>
          {blog.adminReview ? (
            <div className="bg-dash-foreground border rounded-lg p-4 text-left whitespace-pre-wrap">
              <p>
                <strong className="text-red-500 font-bold">Reason:</strong>{" "}
                {blog.adminReview.split("\n")[0] || "No reason provided"}
              </p>
              {blog.adminReview.includes("\nSuggestion:") && (
                <p>
                  <strong className="text-green-500 font-bold">Suggestion:</strong>{" "}
                  {blog.adminReview.split("\nSuggestion:")[1] || "No suggestions available"}
                </p>
              )}
            </div>
          ) : (
            <p className="text-sm">No review notes provided.</p>
          )}
          <button
            onClick={() => router.push(`/dashboard/create/blog?Id=${blog.id}`)}
            className="mt-6 bg-indigo-600 text-white px-4 py-2 mr-2 rounded-lg hover:bg-indigo-700"
          >
            Edit & Resubmit
          </button>
          <button
            onClick={() => router.push(`/dashboard/blogs`)}
            className="mt-6 bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700"
          >
            Go to listing
          </button>
        </div>
      ) : (
        <div className="bg-dash-foreground border border-gray-400 rounded-xl p-4 md:p-6 max-w-lg text-center shadow-md whitespace-pre-wrap">
          <h2 className="text-2xl font-bold mb-3">🔍 Under Review</h2>
          <p className="mb-4">
            Your blog <strong>{blog.title}</strong> is currently being reviewed. 
            This usually takes a few moments. Please check back shortly.
          </p>
          <div className="flex gap-4 justify-center">
            <button
              onClick={() => router.refresh()}
              className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700"
            >
              Check Status
            </button>
            <button
              onClick={() => router.push("/dashboard/blogs")}
              className="bg-gray-600 text-white px-4 py-2 rounded-lg hover:bg-gray-700"
            >
              Go to listing
            </button>
          </div>
        </div>
      )}
    </div>
    </>
  );
}


export default function BlogResultPage() {
  return (
    <Suspense fallback={<div className="p-10 text-center">Loading...</div>}>
      <BlogResultClient />
    </Suspense>
  );
}