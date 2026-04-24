// app/dashboard/product/result/page.tsx
"use client";
export const dynamic = "force-dynamic";

import { Suspense } from "react";
import TopHeader from "@/components/ui/topheader";
import { toast } from "sonner";

// Client component that uses hooks
function ProductResultClient() {
  const { useSearchParams, useRouter } = require("next/navigation");
  const { useEffect, useState } = require("react");

  const searchParams = useSearchParams();
  const slug = searchParams?.get("slug");
  const router = useRouter();

  const [product, setProduct] = useState(null);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!slug) return;
    const fetchProduct = async () => {
      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/products/productbyslug/${slug}?depth=0`,
          { credentials: "include" },
        );
        if (res.ok) {
          const data = await res.json();
          setProduct(data?.data);
        }
      } catch (err) {
        console.error("Error fetching product result:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [slug]);

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/users/meapi`,
          { credentials: "include" },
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

  // Show coin reward toast only once on first-time approval
  useEffect(() => {
    if (!product) return;
    if (product.approvedForSale !== "approved") return;
    if (!product.listingRewardGranted) return;

    // Use sessionStorage to fire only once per result page visit
    const toastKey = `reward_toast_${product.id}`;
    if (sessionStorage.getItem(toastKey)) return;
    sessionStorage.setItem(toastKey, "1");

    toast.success("🎉 +10 Coins Awarded!", {
      description:
        "Congratulations! You earned 10 coins for your product approval.",
      duration: 6000,
    });
  }, [product]);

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

  if (!product) return <p className="text-center py-10">Product not found.</p>;

  return (
    <>
      <TopHeader user={user} title="Review" />
      <div className="flex flex-col items-center justify-center min-h-[calc(100vh-4rem)] py-8 md:py-12 px-4 md:px-6">
        {product.approvedForSale === "approved" ? (
          <div className="border border-green-400 rounded-xl p-6 max-w-lg text-center shadow-md">
            <h2 className="text-2xl font-bold mb-3 text-green-600">
              🎉 Product Approved!
            </h2>
            <p className="mb-4 whitespace-pre-wrap border-green-400">
              Your product <strong>{product.name}</strong> has been approved and
              is now live!
            </p>
            <div className="flex gap-4 justify-center">
              <button
                onClick={() => router.push("/dashboard/products")}
                className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700"
              >
                Go to listing
              </button>
              <button
                onClick={() => router.push(`/product/${product.slug}`)}
                className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700"
              >
                View Product
              </button>
            </div>
          </div>
        ) : product.approvedForSale === "denied" ? (
          <div className="md:border rounded-xl md:p-6 max-w-lg text-center md:shadow-md whitespace-pre-wrap">
            <h2 className="text-xl md:text-2xl font-bold mb-3 text-red-700">
              ❌ Product Denied
            </h2>
            <p className="mb-4 text-red-700">
              Unfortunately, your product <strong>{product.name}</strong> was
              denied.
            </p>
            {product.adminReview ? (
              <div className="bg-dash-foreground rounded-lg p-4 text-left whitespace-pre-wrap">
                <p>
                  <strong className="text-red-500 font-bold">Reason:</strong>{" "}
                  {product.adminReview.split("\n")[0] || "No reason provided"}
                </p>
                {product.adminReview.includes("\nSuggestion:") && (
                  <p>
                    <strong className="text-green-500 font-bold">
                      Suggestion:
                    </strong>{" "}
                    {product.adminReview.split("\nSuggestion:")[1] ||
                      "No suggestions available"}
                  </p>
                )}
              </div>
            ) : (
              <p className="text-sm">No review notes provided.</p>
            )}
            <button
              onClick={() =>
                router.push(`/dashboard/create/product?Id=${product.id}`)
              }
              className="mt-6 bg-indigo-600 text-white px-4 py-2 mr-2 rounded-lg hover:bg-indigo-700"
            >
              Edit & Resubmit
            </button>
            <button
              onClick={() => router.push(`/dashboard/products`)}
              className="mt-6 bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700"
            >
              Go to listing
            </button>
          </div>
        ) : (
          <div className="bg-dash-foreground border border-gray-400 rounded-xl p-4 md:p-6 max-w-lg text-center shadow-md whitespace-pre-wrap">
            <h2 className="text-2xl font-bold mb-3">📝 Draft Saved</h2>
            <p className="mb-4">
              Your product <strong>{product.name}</strong> has been saved as a
              draft. You can edit it anytime and submit for approval when ready.
            </p>
            <div className="flex gap-4 justify-center">
              <button
                onClick={() =>
                  router.push(`/dashboard/create/product?Id=${product.id}`)
                }
                className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700"
              >
                Edit Draft
              </button>
              <button
                onClick={() => router.push("/dashboard/products")}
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

export default function ProductResultPage() {
  return (
    <Suspense fallback={<div className="p-10 text-center">Loading...</div>}>
      <ProductResultClient />
    </Suspense>
  );
}
