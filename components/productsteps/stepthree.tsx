"use client";
import Link from "next/link";
import { log } from "node:console";
import { useEffect, useState } from "react";
import { toast } from "sonner";

export const Step3 = ({ nextStep, prevStep, formData, setFormData }) => {
  const [images, setImages] = useState(formData.images || []);
  const [affiliated_with, setaffiliated_with] = useState(
    formData.affiliated_with || ""
  );
  // const [approval, setApproval] = useState(formData.needsApproval || false);
  const [listingCategory, setListingCategory] = useState(
    formData.listingCategory || "asset"
  );
  const [productFile, setProductFile] = useState(
    formData.product_files || null
  );
  const [error, setError] = useState("");
  // console.log("images", images);
  // console.log("step 3 formData", images);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;

    if (!files) {
      setError("No files selected.");
      return;
    }
    const validFiles = Array.from(files);

    if (validFiles.length > 0) {
      const fileFormData = new FormData();
      validFiles.forEach((file) => fileFormData.append("file", file));

      try {
        const mediaRes = await fetch(
          `${process.env.NEXT_PUBLIC_SERVER_URL}/api/Media`, // Use backticks for template literal
          {
            method: "POST",
            credentials: "include",
            body: fileFormData,
          }
        );

        const mediaData = await mediaRes.json();
        // console.log("uploadedImages", mediaData);

        if (mediaRes.ok) {
          const uploadedImages = Array.isArray(mediaData.doc)
            ? mediaData.doc.map((item: { id: string; url: string }) => ({
                id: item.id,
                image: item.url, // Fix: Ensure image is the correct field for image URL
              }))
            : mediaData.doc?.url
              ? [{ id: mediaData.doc.id, image: mediaData.doc.url }] // Fix: Ensure image is the correct field for image URL
              : [];
          // console.log("uploadedImages", uploadedImages);
          setFormData((prevData) => ({
            ...prevData,
            images: [...prevData.images, ...uploadedImages],
          }));

          setError("");
        } else {
          setError("Media upload failed. Please try again.");
        }
      } catch (mediaError) {
        setError("Media upload failed. Please try again.");
      }
    } else {
      setError("Please select valid image files (max 2MB each).");
    }
  };

  const handleProductFileChange = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    let uploadedFileId = null;

    try {
      const fileFormData = new FormData();
      fileFormData.append("file", file);

      const mediaRes = await fetch(
        `${process.env.NEXT_PUBLIC_SERVER_URL}/api/product_files`,
        {
          method: "POST",
          credentials: "include",
          body: fileFormData,
        }
      );

      if (!mediaRes.ok) {
        console.error("Error uploading media:");
        toast.error("Media upload failed. Please try again.");
        return; // Stop execution if media upload fails
      }

      const mediaData = await mediaRes.json();
      // const uploadedFilesIds = Array.isArray(mediaData.doc)
      //   ? mediaData.doc.map((file: { id: string }) => file.id)
      //   : mediaData.doc.id;
      const uploadedFilesIds = Array.isArray(mediaData.doc)
        ? mediaData.doc.map((file: { id: string; filename: string }) => ({
            id: file.id,
            filename: file.filename,
          }))
        : mediaData.doc
          ? {
              id: mediaData.doc.id,
              filename: mediaData.doc.filename,
            }
          : [];

      console.log("Uploaded File IDs:", uploadedFilesIds);

      // Update the product file state
      setProductFile(uploadedFilesIds);
    } catch (error) {
      console.error("Media upload error:", error);
      toast.error("Media upload failed. Please try again.");
    }
  };

  useEffect(() => {
    return () => {
      images.forEach((image) => URL.revokeObjectURL(image));
    };
  }, [images]);

  const handleNext = () => {
    if (!affiliated_with.trim()) {
      setError("Affiliation field cannot be empty.");
      return;
    }
    setFormData((prevData) => ({
      ...prevData,
      affiliated_with,
      // needsApproval: approval,
      listingCategory,
      product_files: productFile,
    }));
    nextStep();
  };

  return (
    <div className="p-8 mx-auto text-white">
      <h3 className="text-3xl font-bold text-center mb-6">
        Step 3: Product Details
      </h3>

      <div className="mb-5">
        <label htmlFor="images" className="block text-sm font-medium mb-2">
          Upload Images :
        </label>
        <input
          type="file"
          id="images"
          accept="image/*"
          multiple
          onChange={handleFileChange}
          className="w-full p-3 border border-gray-300 rounded-xl bg-indigo-900 text-white focus:outline-none focus:ring-2 focus:ring-purple-400"
        />
        <p className="text-sm text-gray-400 mt-1 ms-1">
          Upload one or more images of the product.
        </p>
        {/* {error && <p className="mt-2 text-sm text-red-400">{error}</p>} */}
        {formData.images.length > 0 ? (
          <p className="mt-2 text-sm text-green-400">Image already updated!</p>
        ) : error ? (
          <p className="mt-2 text-sm text-red-400">{error}</p>
        ) : null}
      </div>

      <div className="mb-5">
        <label
          htmlFor="affiliated_with"
          className="block text-sm font-medium mb-2"
        >
          Affiliated With :
        </label>
        <input
          type="text"
          id="affiliated_with"
          value={affiliated_with}
          onChange={(e) => setaffiliated_with(e.target.value)}
          placeholder="Enter affiliation"
          className="w-full p-3 border border-gray-300 rounded-xl bg-indigo-800 text-white focus:outline-none focus:ring-2 focus:ring-purple-400"
        />
        <p className="text-sm text-gray-400 mt-1 ms-1">
          Specify the affiliation, if any.
        </p>
      </div>

      <div className="mb-5">
        <label
          htmlFor="listingCategory"
          className="block text-sm font-medium mb-2"
        >
          Listing Category :
        </label>
        <select
          id="listingCategory"
          value={listingCategory}
          onChange={(e) => setListingCategory(e.target.value)}
          className="w-full p-3 border border-gray-300 rounded-xl bg-indigo-800 text-white focus:outline-none focus:ring-2 focus:ring-purple-400"
        >
          <option value="asset">Asset</option>
          <option value="prompt">Prompt</option>
        </select>
        <p className="text-sm text-gray-400 mt-1 ms-1">
          Select the category for the listing.
        </p>
      </div>

      <div className="mb-5">
        <label
          htmlFor="product_files"
          className="block text-sm font-medium mb-2"
        >
          Upload Product File :
        </label>
        <input
          type="file"
          id="product_files"
          accept="application/pdf, application/zip, application/octet-stream"
          onChange={handleProductFileChange}
          className="w-full p-3 border border-gray-300 rounded-xl bg-indigo-900 text-white focus:outline-none focus:ring-2 focus:ring-purple-400"
        />
        <p className="text-sm text-gray-400 mt-1 ms-1">
          Upload the product file in PDF, ZIP, or other accepted formats.
        </p>
        {/* {formData.product_files.length > 0 && (
          <p className="mt-2 text-sm text-green-400">file already updated!</p>
        )} */}
      </div>

      {/* <div className="mb-6 flex items-center">
        <input
          type="checkbox"
          id="approval"
          checked={approval}
          onChange={() => setApproval(!approval)}
          className="mr-3 h-5 w-5 text-purple-600 border-gray-300 rounded focus:ring-purple-500"
        />
        <label htmlFor="approval" className="text-sm">
          Send for Approval
        </label>
      </div> */}

      <div className="flex justify-between mt-6 items-center">
        <div className="flex gap-3">
          <button
            onClick={prevStep}
            className="bg-white text-indigo-800 font-semibold py-2 px-6 rounded-lg shadow-md hover:bg-gray-400 hover:shadow-lg transition-all duration-300"
          >
            Previous
          </button>
          <Link
            href="/dashboard"
            className="bg-white text-indigo-800 font-semibold py-2 px-6 rounded-lg shadow-md hover:bg-gray-400 hover:shadow-lg transition-all duration-300"
          >
            Cancel
          </Link>
        </div>

        <button
          onClick={handleNext}
          className="bg-blue-600 text-white font-semibold py-2 px-6 rounded-lg shadow-md hover:bg-blue-700 hover:shadow-lg transition-all duration-300 flex items-center justify-center"
        >
          Next
        </button>
      </div>
    </div>
  );
};
