"use client";
import React, { useState } from "react";
import DownloadButton from "@/app/(mainapp)/thank-you/DownloadButton";
import Loader from "@/components/Loader";
import Link from "next/link";
import { Purchase } from "@/server/payload-types";
import { SpaceModal } from "@/components/SpaceModal";
import { Button } from "@/components/ui/button";

const PurchaseProduct = ({ user, purchases }: any) => {
  const [showAlldescription, setShowAllDescription] = useState<Purchase | null>(null);

  const handleCardClick = (purchase: Purchase) => {
    setShowAllDescription(purchase);
  };

  return (
    <>
      <Loader />
      <div className="mx-auto lg:px-6 pt-8">
        <h1 className="md:mt-8 text-3xl font-bold tracking-tight sm:text-4xl text-center">
          Assets Purchases
        </h1>

        {!purchases || purchases.length === 0 ? (
          <div className="text-center mt-20 mb-20">No Purchases Available</div>
        ) : (
          <>
            {/* ✅ Cards in grid layout */}
            <div className="px-4 md:px-8 mt-8 md:mt-12 grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-3 gap-3 md:gap-5">
              {purchases.map((purchase: any) => (
                <div
  key={purchase.id}
  className="bg-indigo-700 border border-gray-200 p-4 rounded-xl shadow-lg hover:scale-[1.02] transition-transform"
  onClick={() => handleCardClick(purchase)}
>
  <div className="space-y-2">
    <p className="text-gray-200 text-base">
      <span className="font-bold">Purchase ID:</span>{" "}
      {purchase.id.length > 18
        ? purchase.id.substring(0, 18) + "..."
        : purchase.id}
    </p>

    <p className="text-gray-200 text-base">
      <span className="font-bold">Product Name:</span>{" "}
      {purchase?.product?.name?.length > 25
        ? purchase.product.name.substring(0, 25) + "..."
        : purchase.product.name}
    </p>

    {/* ✅ Purchase Date */}
    <p className="text-gray-200 text-base">
      <span className="font-bold">Purchase Date:</span>{" "}
      {new Date(purchase.createdAt).toLocaleDateString("en-IN", {
        year: "numeric",
        month: "short",
        day: "numeric",
      })}
    </p>

    <div
      className="pt-2"
      onClick={(e) => e.stopPropagation()} // ✅ Prevent modal open on download
    >
      <DownloadButton
        productFiles={purchase.product.product_files}
        product={purchase.product}
        userId={user.id}
        type="product"
      />
    </div>
  </div>
</div>

              ))}
            </div>

            <div className="mt-8 text-right px-4 md:px-8">
              <Link
                href="/"
                className="text-sm font-medium text-blue-500 hover:text-blue-600 transition"
              >
                Continue Shopping →
              </Link>
            </div>
          </>
        )}
      </div>

      {/* ✅ Modal */}
      {showAlldescription && (
        <SpaceModal
          title=""
          description=""
          isOpen={true}
          onClose={() => setShowAllDescription(null)}
        >
          <div className="space-y-3 py-2 pb-2">
            <p className="text-2xl font-bold">
              {showAlldescription?.product?.name}
            </p>
            <p className="text-lg text-gray-700">
              {showAlldescription?.product?.description}
            </p>
            <div className="pt-6 space-x-2 flex items-center justify-end">
              <Button
                variant="outline"
                onClick={() => setShowAllDescription(null)}
              >
                Close
              </Button>
            </div>
          </div>
        </SpaceModal>
      )}
    </>
  );
};

export default PurchaseProduct;
