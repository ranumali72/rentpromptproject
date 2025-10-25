"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Input } from "../ui/input";
import { useRouter } from "next/navigation";
import ConfirmationModal from "../ui/dashboard/confirmdelete";
import Select from "react-select";

import Image from "next/image";
import { Button } from "../ui/button";

import axios from "axios";
import {
  handleRemoveFile,
  handleUploadFile,
} from "@/app/utils/fileuploadhelper";
import { X } from "lucide-react";
type ValidationErrors = {
  images?: string;
  affiliated_with?: string;
  listingCategory?: string;
  category?: string;
  product_files?: string;
};

export const Step3 = ({ nextStep, prevStep, formData, setFormData }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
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
    formData?.product_files || null
  );
  const [errors, setErrors] = useState<ValidationErrors>({});
  const fileInputRef = useRef(null);
  const ImageRef = useRef(null);

  const router = useRouter();

  const [productCategory, setProductCategory] = useState([]);
  const [productCategories, setProductCategories] = useState([]);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await axios.get(
          `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/category?limit=0`
        );
        const categories = response.data.docs.map((cat) => ({
          id: cat.id,
          label: cat.label,
          value: cat.value,
        }));

        setProductCategories(categories);
      } catch (error) {
        console.error("Error fetching categories:", error);
      }
    };

    fetchCategories();
  }, []);

  const handleProductChange = (selectedOption) => {
    setProductCategory(selectedOption || null);

    setFormData((prev) => ({
      ...prev,
      productCategory: selectedOption,
      productCategoryLabel: selectedOption ? selectedOption?.label : "",
    }));
  };

  useEffect(() => {
    if (formData.productCategory && productCategories.length > 0) {
      const selectedCategory = productCategories.find(
        (cat) =>
          cat.id ===
          (typeof formData.productCategory === "object"
            ? formData.productCategory.id
            : formData.productCategory)
      );

      if (selectedCategory) {
        setProductCategory(selectedCategory);
      }
    }
  }, [formData.productCategory, productCategories]);

  const validateFields = () => {
    const newErrors: ValidationErrors = {};

    if (formData.images.length === 0) {
      newErrors.images = "Please upload at least one image.";
    }

    if (!formData.listingCategory) {
      newErrors.listingCategory = "Please select a listing category.";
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
      setErrors({ images: "No files selected." });
      return;
    }
    if (formData?.images?.length >= 4) {
      setErrors({ images: "You have already uploaded 4 images." });
      e.target.value = ""; // Reset file input
      return;
    }
    if (formData?.images?.length + files.length > 4) {
      setErrors({ images: "You can only upload up to 4 images in total." });
      e.target.value = "";
      return;
    }

    const validFiles = Array.from(files);

    if (validFiles.length > 0) {
      setLoading(true);
      let uploadedImages: { id: string; image: string; filename: string }[] =
        [];
      try {
        for (const file of validFiles) {
          const fileFormData = new FormData();
          fileFormData.append("file", file);

          const mediaRes = await fetch(
            `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/media?depth=0`,
            {
              method: "POST",
              credentials: "include",
              body: fileFormData,
            }
          );

          const mediaData = await mediaRes.json();
          if (mediaRes.ok && mediaData?.doc?.id) {
            uploadedImages.push({
              id: mediaData?.doc?.id,
              image: mediaData?.doc?.url,
              filename: mediaData?.doc?.filename,
            });
          } else {
            throw new Error("Failed to upload an image.");
          }
        }

        if (uploadedImages.length > 0) {
          setFormData((prevData) => ({
            ...prevData,
            images: [...(prevData.images || []), ...uploadedImages],
          })); // Replace old images
          setErrors({ images: "" });
        } else {
          setErrors({ images: "No images were uploaded." });
        }
      } catch (error) {
        console.error("Image upload error:", error);
        setErrors({ images: "Media upload failed." });
      } finally {
        setLoading(false);
        e.target.value = ""; // Reset file input
      }
    }
  };

  const removeImages = (indexToRemove: number) => {
    setFormData((prevData) => ({
      ...prevData,
      images: prevData.images.filter((_, index) => index !== indexToRemove),
    }));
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
  const confirmDelete = () => {
    localStorage.removeItem("productFormData");
    localStorage.removeItem("productFormStep");
    router.push("/dashboard");
  };

  const closeModal = () => setIsModalOpen(false);

  return (
    <>
      <div className="mx-auto text-white">
        <div className="mb-6">
          <h2 className="text-2xl md:text-3xl font-bold text-[hsl(var(--card-foreground))]">
            Media & Files
          </h2>
          <p className="text-sm md:text-base text-[hsl(var(--muted-foreground))] mt-1">
            Upload engaging visuals and attach your product file. Great media
            improves conversion.
          </p>
        </div>
        <div className="mb-5">
          <label
            htmlFor="productCategory"
            className="block text-sm font-medium mb-1 text-white"
          >
            Product Categories
          </label>

          <Select
            options={productCategories}
            className="w-full rounded-lg"
            getOptionLabel={(e) => e.label}
            getOptionValue={(e) => String(e.id)}
            value={productCategory}
            onChange={handleProductChange}
            isLoading={productCategories.length === 0}
            styles={{
              control: (base, state) => ({
                ...base,
                backgroundColor: "hsl(var(--card))",
                color: "hsl(var(--card-foreground))",
                borderColor: "hsl(var(--border))",
                borderRadius: "50px",
                height: "2.5rem",
                boxShadow: state.isFocused
                  ? "0 0 0 1px hsl(var(--ring))"
                  : base.boxShadow,
              }),
              singleValue: (base) => ({
                ...base,
                color: "hsl(var(--card-foreground))",
              }),
              multiValueLabel: (base) => ({
                ...base,
                color: "hsl(var(--card-foreground))",
              }),
              placeholder: (base) => ({
                ...base,
                color: "hsl(var(--muted-foreground))",
              }),
              input: (base) => ({
                ...base,
                color: "hsl(var(--card-foreground))",
              }),
              menu: (base) => ({
                ...base,
                backgroundColor: "hsl(var(--card))",
                border: "1px solid hsl(var(--border))",
              }),
              option: (base, state) => ({
                ...base,
                backgroundColor: state.isFocused
                  ? "hsl(var(--accent))"
                  : "hsl(var(--card))",
                color: state.isFocused
                  ? "hsl(var(--accent-foreground))"
                  : "hsl(var(--card-foreground))",
              }),
            }}
          />
          <p className="text-sm text-[hsl(var(--muted-foreground))] mt-1">
            Choose the most relevant category to help users discover your
            product.
          </p>
        </div>

        <div className="mb-5">
          <label htmlFor="images" className="block text-sm font-medium mb-1">
            Product Thumbnail Images <span className="text-red-500">*</span>
          </label>
          <Input
            type="text"
            // className="w-full mx-auto border text-white border-gray-300 rounded-lg bg-dash focus:outline-none focus:ring-2 focus:ring-purple-400"
            value={
              formData.images.length === 1
                ? formData.images[0]?.filename
                  ? formData.images[0]?.filename
                  : formData.images[0]?.image?.filename || "1 image selected"
                : formData.images.length > 1
                ? `${formData.images.length} images selected`
                : "Click here to upload images"
            }
            readOnly
            onClick={() => ImageRef.current?.click()} // Clicking will trigger file input
          />
          <input
            type="file"
            id="images"
            ref={ImageRef}
            accept="image/*"
            multiple
            onChange={handleFileChange}
            className="hidden w-full border border-gray-300 rounded-lg bg-dash text-white focus:outline-none focus:ring-2 focus:ring-purple-400"
          />
          {errors.images && (
            <p className="mt-1 text-sm text-red-400">{errors.images}</p>
          )}

          <div className="flex items-center mt-2">
            {!loading && formData.images.length > 0 && (
              <span className="text-green-500 font-medium">
                ✅ Image uploaded!
              </span>
            )}
          </div>

          {/* Image Preview */}
          {formData.images.length > 0 && (
            <div className="mt-3 flex gap-2 overflow-x-auto scrollbar-hide">
              {formData.images.map((img, index) => (
                <div
                  key={index}
                  className="relative rounded-lg overflow-hidden border border-muted shadow-sm flex-none"
                >
                  <div className=" w-32 h-32">
                    <img
                      src={img?.url || img?.image}
                      alt="Uploaded"
                      className="w-full h-full object-cover rounded-lg"
                      loading="lazy"
                    />
                  </div>
                  <div
                    className="
            absolute top-1 right-1
            flex items-center justify-center
          w-7 h-7
            bg-red-500 text-white
            rounded-full
            hover:scale-110 transition-transform duration-200 hover:bg-red-700
            shadow
          "
                    onClick={() => removeImages(index)}
                  >
                    <span className="p-1">
                      <X size={10} className="h-full w-full" />
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
          <div className="flex items-center mt-2 gap-2">
            {loading && (
              <span className="loader border-2 mr-2 border-t-indigo-500 border-gray-300 rounded-full w-5 h-5 animate-spin"></span>
            )}
            <p className="text-sm text-[hsl(var(--muted-foreground))] break-words">
              You can upload up to 4 images max. Your first image will be your
              thumbnail image and else your output image.
            </p>
          </div>
        </div>

        <div className="mb-5">
          <label
            htmlFor="product_files"
            className="block text-sm font-medium mb-1"
          >
            Product File <span className="text-red-500">*</span>
          </label>
          <Input
            type="text"
            className="cursor-pointer w-full mx-auto border p-2 text-white border-gray-300 rounded-lg bg-dash focus:outline-none focus:ring-2 focus:ring-purple-400"
            // className="w-full mx-auto border text-white border-gray-300 rounded-lg bg-dash focus:outline-none focus:ring-2 focus:ring-purple-400"
            value={
              productFile
                ? productFile.filename
                  ? productFile?.filename
                  : productFile?.name
                : "Click here to upload a file"
            }
            readOnly
            onClick={() => fileInputRef.current?.click()} // Clicking will trigger file input
          />
          <Input
            type="file"
            id="product_files"
            ref={fileInputRef}
            accept="application/pdf, application/zip, application/octet-stream"
            // onChange={handleProductFileChange}
            onChange={(e) =>
              handleUploadFile({
                event: e,
                updateFileState: setProductFile,
                setLoading: setFileLoading,
                updateFormData: setFormData,
                updateErrors: setErrors,
                // allowedFileTypes: ["application/pdf, application/zip, application/octet-stream"], // Only PDF allowed
              })
            }
            className="hidden w-full border border-gray-300 bg-dash rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-white"
          />
          {errors.product_files && (
            <p className="mt-2 text-sm text-red-400">{errors.product_files}</p>
          )}
          <div className="flex items-center mt-2">
            {fileLoading && (
              <span className="loader border-2 border-t-indigo-500 border-gray-300 rounded-full w-5 h-5 animate-spin me-1"></span>
            )}
            {!fileLoading && productFile ? (
              <span className="text-green-500 font-medium">
                ✅ File uploaded!
              </span>
            ) : (
              <p className="text-sm text-[hsl(var(--muted-foreground))] mt-1 ms-1">
                Please upload your{" "}
                {formData.listingCategory === "prompt"
                  ? "Prompt"
                  : "Asset or any Related File"}{" "}
                here.
              </p>
            )}
          </div>

          {formData?.product_files?.url && (
            <div className="flex gap-2 items-center mt-2">
              <div className="relative">
                <Link href={formData?.product_files?.url} target="_blank">
                  <Image
                    alt="pdf"
                    src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/PDF-icon.svg.webp`}
                    width={30}
                    height={40}
                  />
                </Link>

                <div
                  className="
    absolute top-0 right-0 
    translate-x-1/3 -translate-y-1/3
    bg-red-500 hover:bg-red-600 
    text-white rounded-full 
     w-7 h-7 sm:w-5 sm:h-5 
    flex items-center justify-center 
    text-[10px] sm:text-[12px] 
    shadow-md transition"
                  onClick={() =>
                    handleRemoveFile({
                      updateFileState: setProductFile,
                      updateFormData: setFormData,
                    })
                  }
                >
                  <span className="p-1">
                    <X size={10} className="h-full w-full" />
                  </span>
                </div>
              </div>
              <Link href={formData?.product_files?.url} target="_blank">
                <p className="text-gray-500">
                  {formData.product_files?.filename
                    ? formData.product_files?.filename
                    : formData.product_files?.name}
                </p>
                Click here to view the PDF file.
              </Link>
            </div>
          )}

          <div className="flex flex-wrap justify-between mt-8 gap-3">
            <div className="flex gap-3 flex-shrink-0">
              <Button
                variant="secondary"
                onClick={prevStep}
                className="px-2 py-1 text-xs sm:px-3 sm:py-2 sm:text-sm"
              >
                Previous
              </Button>
              <Button
                variant="secondary"
                onClick={() => setIsModalOpen(true)}
                className="px-2 py-1 text-xs sm:px-3 sm:py-2 sm:text-sm"
              >
                Cancel
              </Button>
            </div>
            <div className="flex-shrink-0">
              <Button
                onClick={handleNext}
                className="px-2 py-1 text-xs sm:px-3 sm:py-2 sm:text-sm"
              >
                Save & Next
              </Button>
            </div>
          </div>
        </div>
      </div>
      <ConfirmationModal
        component="prod3rd"
        isOpen={isModalOpen}
        onConfirm={confirmDelete}
        onCancel={closeModal}
        title="Confirm Cancel"
        message={`Are you sure want to cancel?`}
      />
    </>
  );
};
