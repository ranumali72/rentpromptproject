"use client";
import Link from "next/link";
import { log } from "node:console";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Input } from "../ui/input";
import CustomDropdown from "../ui/dashboard/customdropdown";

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
  const [loading, setLoading] = useState(false);
  const [fileLoading, setFileLoading] = useState(false);

  const [category, setCategory] = useState(formData.category || "");
  // const [approval, setApproval] = useState(formData.needsApproval || false);
  const [listingCategory, setListingCategory] = useState(
    formData.listingCategory || "asset"
  );
  const [productFile, setProductFile] = useState(
    formData.product_files || null
  );
  const [errors, setErrors] = useState<ValidationErrors>({});

  const validateFields = () => {
    const newErrors: ValidationErrors = {};

    if (formData.images.length === 0) {
      newErrors.images = "Please upload at least one image.";
    }

    // if (!formData.affiliated_with.trim()) {
    //   newErrors.affiliated_with = "Affiliated With field cannot be empty.";
    // }

    if (!formData.listingCategory) {
      newErrors.listingCategory = "Please select a listing category.";
    }

    // if (!formData.category) {
    //   newErrors.category = "Please select a category.";
    // }

    if (!productFile) {
      newErrors.product_files = "Please upload a product file.";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
  //   const files = e.target.files;

  //   if (!files || files.length === 0) {
  //     setErrors((prev) => ({ ...prev, images: "No files selected." }));
  //     return;
  //   }
  //   const validFiles = Array.from(files);

  //   if (validFiles.length > 0) {
  //     setLoading(true); // Start loading
  //     // setImageUpload(false);
  //     const fileFormData = new FormData();
  //     validFiles.forEach((file) => fileFormData.append("file", file));

  //     try {
  //       const mediaRes = await fetch(
  //         `${process.env.NEXT_PUBLIC_SERVER_URL}/api/Media`, // Use backticks for template literal
  //         {
  //           method: "POST",
  //           credentials: "include",
  //           body: fileFormData,
  //         }
  //       );

  //       const mediaData = await mediaRes.json();
  //       console.log("uploadedImages repsonse", mediaData);

  //       if (mediaRes.ok) {
  //         const uploadedImages = Array.isArray(mediaData.doc)
  //           ? mediaData.doc.map((item: { id: string; url: string }) => ({
  //               id: item.id,
  //               image: item.url, // Fix: Ensure image is the correct field for image URL
  //             }))
  //           : mediaData.doc?.url
  //             ? [{ id: mediaData.doc.id, image: mediaData.doc.url }] // Fix: Ensure image is the correct field for image URL
  //             : [];
  //         console.log("uploadedImages", uploadedImages);
  //         setFormData((prevData) => ({
  //           ...prevData,
  //           images: [...prevData.images, ...uploadedImages],
  //         }));

  //         // setImageUpload(true);
  //         setLoading(false); // Start loading
  //         setErrors((prev) => ({ ...prev, images: "" }));
  //       } else {
  //         setErrors((prev) => ({ ...prev, images: "Media upload failed." }));
  //       }
  //     } catch (mediaError) {
  //       setErrors((prev) => ({ ...prev, images: "Media upload failed." }));
  //     }
  //   } else {
  //     setErrors((prev) => ({
  //       ...prev,
  //       images: "Please select valid image files.",
  //     }));
  //   }
  // };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;

    if (!files || files.length === 0) {
      setErrors((prev) => ({ ...prev, images: "No files selected." }));
      return;
    }

    const validFiles = Array.from(files); // Convert FileList to Array
    if (validFiles.length > 0) {
      setLoading(true); // Start loading
      let uploadedImages: { id: string; image: string }[] = [];
      // console.log("uploadedImages",uploadedImages

      try {
        for (const file of validFiles) {
          const fileFormData = new FormData();
          fileFormData.append("file", file);

          // Upload each file one by one
          const mediaRes = await fetch(
            `${process.env.NEXT_PUBLIC_SERVER_URL}/api/Media`, // Use backticks for template literal
            {
              method: "POST",
              credentials: "include",
              body: fileFormData,
            }
          );

          const mediaData = await mediaRes.json();
          // console.log("mediaData res", mediaData);
          if (mediaRes.ok) {
            const uploadedImage = mediaData?.doc?.id
              ? { id: mediaData.doc.id, image: mediaData.doc.url } // Extract image ID and URL
              : null;

            if (uploadedImage) {
              uploadedImages.push(uploadedImage);
            }
          } else {
            throw new Error("Failed to upload an image.");
          }
        }

        // Update formData with all uploaded images
        if (uploadedImages.length > 0) {
          setFormData((prevData) => ({
            ...prevData,
            images: [...prevData.images, ...uploadedImages],
          }));
          setErrors((prev) => ({ ...prev, images: "" })); // Clear errors
        } else {
          setErrors((prev) => ({
            ...prev,
            images: "No images were uploaded.",
          }));
        }
      } catch (error) {
        console.error("Image upload error:", error);
        setErrors((prev) => ({ ...prev, images: "Media upload failed." }));
      } finally {
        setLoading(false); // Stop loading
      }
    } else {
      setErrors((prev) => ({
        ...prev,
        images: "Please select valid image files.",
      }));
    }
  };

  // console.log("after upload mulitple images", formData.images);

  const handleProductFileChange = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) {
      setErrors((prev) => ({ ...prev, product_files: "No file selected." }));
      return;
    }
    setFileLoading(true);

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

      const mediaData = await mediaRes.json();

      if (mediaRes.ok) {
        const uploadedFile = {
          id: mediaData.doc.id,
          filename: mediaData.doc.filename,
        };
        setProductFile(uploadedFile);
        setFileLoading(false); // Stop the loader

        setErrors((prev) => ({ ...prev, product_files: "" }));
      } else {
        setErrors((prev) => ({
          ...prev,
          product_files: "File upload failed.",
        }));
      }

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

    setFormData((prev) => {
      const updated = { ...prev, [name]: value };

      return updated;
    });

    // Validate the field, and if the field is now valid, remove the error
    if (value.trim() !== "") {
      setErrors((prevErrors) => ({ ...prevErrors, [name]: "" }));
    }
  };
  const handleListingCategoryChange = (value: string) => {
    setListingCategory(value);
    setFormData((prevData) => ({
      ...prevData,
      listingCategory: value,
    }));
    if (value.trim() !== "") {
      setErrors((prevErrors) => ({ ...prevErrors, listingCategory: "" }));
    }
  };

  const handleCategoryChange = (value: string) => {
    setCategory(value);
    setFormData((prevData) => ({
      ...prevData,
      category: value,
    }));
    if (value.trim() !== "") {
      setErrors((prevErrors) => ({ ...prevErrors, category: "" }));
    }
  };

  return (
    <div className="p-8 mx-auto text-white">
      {/* <h3 className="md:text-3xl text-2xl font-bold text-center mb-6">
        Step 3 : Product Details
      </h3> */}

      <div className="mb-5">
        <label htmlFor="images" className="block text-sm font-medium mb-1">
          Upload Images <span className="text-red-500">*</span> :
        </label>
        <Input
          type="file"
          id="images"
          accept="image/*"
          multiple
          onChange={handleFileChange}
          className="w-full border border-gray-300 rounded-lg bg-dash text-white focus:outline-none focus:ring-2 focus:ring-purple-400"
        />
        {errors.images && (
          <p className="mt-2 text-sm text-red-400">{errors.images}</p>
        )}
        <div className="flex items-center mt-1">
          <p className="text-sm text-gray-400 ms-1">
            Upload image for the product.
          </p>
          <div className="flex items-center space-x-2 ms-2">
            {loading && (
              <span className="loader border-2 border-t-indigo-500 border-gray-300 rounded-full w-5 h-5 animate-spin"></span>
            )}
            {!loading && formData.images.length > 0 && (
              <span className="text-green-500 font-medium">
                ✅ Image uploaded!
              </span>
            )}
          </div>
        </div>
        <p className="text-sm text-gray-400 mt-1 ms-1">
          You can also upload more than one image(max 4).
        </p>
      </div>

      <div className="mb-5">
        <label
          htmlFor="affiliated_with"
          className="block text-sm font-medium mb-1"
        >
          Affiliated With :
        </label>
        <Input
          type="text"
          id="affiliated_with"
          name="affiliated_with"
          value={formData.affiliated_with}
          onChange={handleChange}
          placeholder="Enter affiliation"
          className="w-full p-3 border border-gray-300 bg-dash rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-400"
        />
        {/* {errors.affiliated_with && (
          <p className="mt-2 text-sm text-red-400">{errors.affiliated_with}</p>
        )} */}
        <p className="text-sm text-gray-400 mt-1 ms-1">
          Specify the affiliation, if any.
        </p>
      </div>

      <div className="mb-5">
        <CustomDropdown
          label={<>Listing Category</>}
          options={["asset", "prompt"]}
          selectedValue={listingCategory}
          onSelect={handleListingCategoryChange}
          error={errors.listingCategory}
        />
        {/* {errors.listingCategory && (
          <p className="mt-2 text-sm text-red-400">{errors.listingCategory}</p>
        )} */}
        <p className="text-sm text-gray-400 mt-1 ms-1">
          Select the category for the product listing.
        </p>
      </div>

      {/* <div className="mb-6">
        <CustomDropdown
          label={<>Model Categories</>}
          options={["all", "gpt", "image"]}
          selectedValue={category}
          onSelect={handleCategoryChange}
          // error={errors.category}
        />
        {errors.category && (
          <p className="mt-2 text-sm text-red-400">{errors.category}</p>
        )}
        <p className="text-sm text-gray-400 mt-1 ms-1">
          Select product category.
        </p>
      </div> */}

      <div className="mb-5">
        <label
          htmlFor="product_files"
          className="block text-sm font-medium mb-1"
        >
          Upload Product File <span className="text-red-500">*</span> :
        </label>
        <Input
          type="file"
          id="product_files"
          accept="application/pdf, application/zip, application/octet-stream"
          onChange={handleProductFileChange}
          className="w-full border border-gray-300 bg-dash rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-400"
        />
        {errors.product_files && (
          <p className="mt-2 text-sm text-red-400">{errors.product_files}</p>
        )}

        {!fileLoading && productFile && (
          <span className="text-green-500 font-medium">✅ File uploaded!</span>
        )}

        <div className="mt-2 flex items-end space-x-2">
          <p className="text-sm text-gray-400 mt-1 ms-1">
            Upload the product file in PDF, ZIP, or other accepted formats.
          </p>
          {fileLoading && (
            <span className="loader border-2 border-t-indigo-500 border-gray-300 rounded-full w-5 h-5 animate-spin"></span>
          )}
        </div>
      </div>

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
            className="bg-white text-indigo-800 font-semibold py-2 px-6 rounded-lg shadow-md hover:bg-slate-200 hover:shadow-lg transition-all duration-300"
          >
            Cancel
          </Link>
        </div>

        <button
          onClick={handleNext}
          className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2 px-6 rounded-lg shadow-md hover:shadow-lg transition-all duration-300 flex items-center justify-center"
        >
          Next
        </button>
      </div>
    </div>
  );
};
