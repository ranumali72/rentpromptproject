"use client";
import Link from "next/link";
import { log } from "node:console";
import { useEffect, useState } from "react";
import { toast } from "sonner";

type ValidationErrors = {
  images?: string;
  affiliated_with?: string;
  listingCategory?: string;
  category?: string;
  product_files?: string;
};

export const Step3 = ({ nextStep, prevStep, formData, setFormData }) => {
  const [images, setImages] = useState(formData.images || []);
  const [affiliated_with, setaffiliated_with] = useState(
    formData.affiliated_with || ""
  );
  const [category, setCategory] = useState(formData.category || "");
  // const [approval, setApproval] = useState(formData.needsApproval || false);
  const [listingCategory, setListingCategory] = useState(
    formData.listingCategory || "asset"
  );
  const [productFile, setProductFile] = useState(
    formData.product_files || null
  );
  const [errors, setErrors] = useState<ValidationErrors>({});
  // console.log("images", images);
  // console.log("step 3 formData", images);

  const validateFields = () => {
    const newErrors: ValidationErrors = {};

    if (formData.images.length === 0) {
      newErrors.images = "Please upload at least one image.";
    }

    if (!formData.affiliated_with.trim()) {
      newErrors.affiliated_with = "Affiliated With field cannot be empty.";
    }

    if (!formData.listingCategory) {
      newErrors.listingCategory = "Please select a listing category.";
    }

    if (!formData.category) {
      newErrors.category = "Please select a category.";
    }

    if (!productFile) {
      newErrors.product_files = "Please upload a product file.";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;

    if (!files || files.length === 0) {
      setErrors((prev) => ({ ...prev, images: "No files selected." }));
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

          setErrors((prev) => ({ ...prev, images: "" }));
        } else {
          setErrors((prev) => ({ ...prev, images: "Media upload failed." }));
        }
      } catch (mediaError) {
        setErrors((prev) => ({ ...prev, images: "Media upload failed." }));
      }
    } else {
      setErrors((prev) => ({
        ...prev,
        images: "Please select valid image files.",
      }));
    }
  };

  const handleProductFileChange = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) {
      setErrors((prev) => ({ ...prev, product_files: "No file selected." }));
      return;
    }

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

      // if (!mediaRes.ok) {
      //   console.error("Error uploading media:");
      //   toast.error("Media upload failed. Please try again.");
      //   return; // Stop execution if media upload fails
      // }

      const mediaData = await mediaRes.json();

      if (mediaRes.ok) {
        const uploadedFile = {
          id: mediaData.doc.id,
          filename: mediaData.doc.filename,
        };
        setProductFile(uploadedFile);
        setErrors((prev) => ({ ...prev, product_files: "" }));
      } else {
        setErrors((prev) => ({
          ...prev,
          product_files: "File upload failed.",
        }));
      }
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
      setErrors((prev) => ({ ...prev, product_files: "File upload failed." }));
      toast.error("Media upload failed. Please try again.");
    }
  };

  useEffect(() => {
    return () => {
      images.forEach((image) => URL.revokeObjectURL(image));
    };
  }, [images]);

  const handleNext = () => {
    // if (!affiliated_with.trim()) {
    //   setError("Affiliation field cannot be empty.");
    //   return;
    // }
    if (validateFields()) {
      setFormData((prevData) => ({
        ...prevData,
        // affiliated_with,
        // needsApproval: approval,
        listingCategory,
        product_files: productFile,
      }));
      nextStep();
    }
  };
  const handleChange = (e) => {
    const { name, value } = e.target;
    // console.log("Before Update:", formData);

    // Update the form data
    // setFormData((prev) => ({ ...prev, [name]: value }));
    setFormData((prev) => {
      const updated = { ...prev, [name]: value };
      // console.log("After Update:", updated); // Debug updated state
      return updated;
    });
    // Optionally, validate the field as the user types or focus changes

    // Validate the field, and if the field is now valid, remove the error
    if (value.trim() !== "") {
      setErrors((prevErrors) => ({ ...prevErrors, [name]: "" }));
    }
  };
  return (
    <div className="p-8 mx-auto text-white">
      <h3 className="md:text-3xl text-2xl font-bold text-center mb-6">
        Step 3 : Product Details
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
        {errors.images && (
          <p className="mt-2 text-sm text-red-400">{errors.images}</p>
        )}
        <p className="text-sm text-gray-400 mt-1 ms-1">
          Upload one or more images of the product.
        </p>
        {/* {error && <p className="mt-2 text-sm text-red-400">{error}</p>} */}
        {/* {formData.images.length > 0 ? (
          <p className="mt-2 text-sm text-green-400">Image already updated!</p>
        ) : error ? (
          <p className="mt-2 text-sm text-red-400">{error}</p>
        ) : null} */}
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
          name="affiliated_with"
          value={formData.affiliated_with}
          onChange={handleChange}
          placeholder="Enter affiliation"
          className="w-full p-3 border border-gray-300 bg-indigo-900 rounded-xl bg-indigo-800 text-white focus:outline-none focus:ring-2 focus:ring-purple-400"
        />
        {errors.affiliated_with && (
          <p className="mt-2 text-sm text-red-400">{errors.affiliated_with}</p>
        )}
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
          onChange={handleChange}
          className="w-full p-3 border border-gray-300 bg-indigo-900 rounded-xl bg-indigo-800 text-white focus:outline-none focus:ring-2 focus:ring-purple-400"
        >
          <option value="asset">Asset</option>
          <option value="prompt">Prompt</option>
        </select>
        {errors.listingCategory && (
          <p className="mt-2 text-sm text-red-400">{errors.listingCategory}</p>
        )}
        <p className="text-sm text-gray-400 mt-1 ms-1">
          Select the category for the listing.
        </p>
      </div>

      <div className="mb-6">
        <label className="block mb-2">Product Categories :</label>
        <select
          name="category"
          value={formData.category}
          onChange={handleChange}
          className="w-full p-3 border border-gray-300 bg-indigo-900 rounded-xl bg-indigo-900 text-white focus:outline-none"
        >
          <option value="" disabled>
            Select a category
          </option>
          <option value="all">All</option>
          <option value="gpt">GPT</option>
          <option value="image">Image</option>
        </select>
        {errors.category && (
          <p className="mt-2 text-sm text-red-400">{errors.category}</p>
        )}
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
          className="w-full p-3 border border-gray-300 bg-indigo-900 rounded-xl bg-indigo-900 text-white focus:outline-none focus:ring-2 focus:ring-purple-400"
        />
        {errors.product_files && (
          <p className="mt-2 text-sm text-red-400">{errors.product_files}</p>
        )}
        <p className="text-sm text-gray-400 mt-1 ms-1">
          Upload the product file in PDF, ZIP, or other accepted formats.
        </p>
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
