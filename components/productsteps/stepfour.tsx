"use client";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import CustomDropdown from "../ui/dashboard/customdropdown";
import Link from "next/link";
import Image from "next/image";
import { Button } from "../ui/button";

export const Step4 = ({ prevStep, formData, setFormData }) => {
  const [loading, setLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const searchParams = useSearchParams(); // Use this to get query parameters
  const id = searchParams.get("Id");

  const [productCategories, setProductCategories] = useState([]);

  useEffect(() => {
    if (!formData.productCategory || productCategories.length === 0) return;

    const selectedCategory = productCategories.find(
      (cat) => cat.id === formData.productCategory
    );
    if (selectedCategory) {
      setFormData((prev) => ({
        ...prev,
        productCategoryLabel: selectedCategory.label || "Unknown Category",
      }));
    }
  }, [formData.productCategory, productCategories]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const save = async () => {
    const price = parseFloat(formData.price);
    setLoading(true);

    try {
      const productimg = formData.images
        .map((item) => {
          if (item.image && item.image.id) {
            return { image: item.image.id };
          } else if (item.id) {
            return { image: item.id };
          }
          return null;
        })
        .filter(Boolean);

      const productFile_id = formData.product_files?.id;
      const productCategory_id = formData.productCategory?.id;
      const dataToSend = {
        ...formData,
        price,
        discountedPrice: formData.discountedPrice !== "" && formData.discountedPrice !== undefined ? parseFloat(formData.discountedPrice) : null,
        product_files: productFile_id,
        images: productimg,
        productCategory: productCategory_id,
      };

      let response;
      let isUpdate = !!id;
      if (isUpdate) {
        // Require re-approval if the product was previously approved or denied
        // Pending products can be updated without re-approval
        if (formData.approvedForSale === "approved" || formData.approvedForSale === "denied") {
          dataToSend.needsApproval = true;
          dataToSend.approvedForSale = "pending";
        } else {
          // Keep existing status for pending products
          dataToSend.needsApproval = formData.needsApproval;
          dataToSend.approvedForSale = formData.approvedForSale;
        }
      }
      if (isUpdate) {
        response = await fetch(
          `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/products/${id}?depth=0`,
          {
            method: "PATCH",
            headers: {
              "Content-Type": "application/json",
            },
            credentials: "include",
            body: JSON.stringify(dataToSend),
          }
        );
      } else {
        response = await fetch(
          `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/products?depth=0`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            credentials: "include",
            body: JSON.stringify(dataToSend),
          }
        );
      }

      if (!response.ok) throw new Error("Failed to save data");

      const result = await response.json();
      const productSlug = result?.doc?.slug;

      if (isUpdate) {
        // Show different message based on whether re-approval was triggered
        if (formData.approvedForSale === "approved" || formData.approvedForSale === "denied") {
          toast.success("Product Updated Successfully and Sent for Approval!");
        } else {
          toast.success("Product Updated Successfully!");
        }
        window.location.replace(`/dashboard/product/result?slug=${productSlug}`);
      } else {
        toast.success("Product Created Successfully!");
        window.location.replace("/dashboard/products");
      }
      localStorage.removeItem("productFormData");
      localStorage.removeItem("productFormStep");
    } catch (error) {
      console.error("api error", error);
      toast.error("An error occurred while saving data.");
    } finally {
      setLoading(false);
    }
  };

  const SubmitData = async () => {
    setIsSubmitting(true);
    // setFormData((prev) => ({
    //   ...prev,
    //   needsApproval: true,
    // }));

    try {
      const productimg = formData.images
        .map((item) => {
          if (item.image && item.image.id) {
            return { image: item.image.id };
          } else if (item.id) {
            return { image: item.id };
          }
          return null;
        })
        .filter(Boolean);

      const productFile_id = formData.product_files?.id;
      const productCategory_id = formData.productCategory?.id;

      const dataToSend = {
        ...formData,
        price: parseFloat(formData.price),
        discountedPrice: formData.discountedPrice !== "" && formData.discountedPrice !== undefined ? parseFloat(formData.discountedPrice) : null,
        images: productimg,
        product_files: productFile_id,
        needsApproval: true,
        productCategory: productCategory_id,
      };

      let response;
      let isUpdate = !!id;
      if (isUpdate) {
        response = await fetch(
          `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/products/${id}?depth=0`,
          {
            method: "PATCH",
            headers: {
              "Content-Type": "application/json",
            },
            credentials: "include",
            body: JSON.stringify(dataToSend),
          }
        );
      } else {
        response = await fetch(
          `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/products?depth=0`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            credentials: "include",
            body: JSON.stringify(dataToSend),
          }
        );
      }

      if (!response.ok) throw new Error("Failed to submit data");

      const result = await response.json();
      const productSlug = result?.doc?.slug;

      if (isUpdate) {
        toast.success("Product Updated Successfully and Sent for Approval!");
      } else {
        toast.success("Product Created Successfully and Sent for Approval");
      }
      window.location.replace(`/dashboard/product/result?slug=${productSlug}`);
      localStorage.removeItem("productFormData");
      localStorage.removeItem("productFormStep");
    } catch (error) {
      toast.error("An error occurred during submission.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDropdownChange = (value: string) => {
    setFormData((prev) => ({
      ...prev,
      listingCategory: value,
    }));
  };
  const handleListingCategorySelect = (value: string) => {
    setFormData((prevData) => ({
      ...prevData,
      listingCategory: value,
    }));
  };

  return (
    <div className="mx-auto text-white">
      <div className="mb-6">
        <h2 className="text-2xl md:text-3xl font-bold text-[hsl(var(--card-foreground))]">
          Review & Publish
        </h2>
        <p className="text-sm md:text-base text-[hsl(var(--muted-foreground))] mt-1">
          Double-check your product details and media. Save as draft or publish
          for review.
        </p>
      </div>
      {/* Existing fields */}
      <div className="mb-6">
        <CustomDropdown
          label="Product Type"
          options={["Prompts", "Assets", "Datasets", "Models", "Automation"]}
          selectedValue={formData.listingCategory}
          onSelect={handleDropdownChange}
          error={
            !formData.listingCategory
              ? "Please select a product type."
              : undefined
          }
          disabled
        />
        <p className="text-sm text-[hsl(var(--muted-foreground))] mt-1">
          This is the product category you selected in Step 1. It cannot be
          changed here.
        </p>
      </div>
      <div className="mb-6">
        <label className="block text-sm font-medium mb-1 text-[hsl(var(--card-foreground))]">
          {formData.listingCategory === "prompt"
            ? "Generation Type"
            : "Asset Type"}
        </label>

        <input
          type="text"
          name="name"
          value={formData.generationType}
          onChange={handleChange}
          readOnly
          aria-disabled="true"
          placeholder="Enter your name"
          className="w-full p-3 border rounded-lg text-[hsl(var(--card-foreground))] focus:outline-none cursor-not-allowed opacity-50 bg-[hsl(var(--card))] border-[hsl(var(--border))]"
        />
        <p className="text-sm text-[hsl(var(--muted-foreground))] mt-1">
          Indicates what kind of output your product relates to (e.g., Text,
          Image, Video, Music, 3D).
        </p>
      </div>

      <div className="mb-6">
        <label className="block text-sm font-medium mb-1 text-[hsl(var(--card-foreground))]">
          Product Title
        </label>

        <input
          type="text"
          name="name"
          value={formData.name}
          onChange={handleChange}
          readOnly
          aria-disabled="true"
          placeholder="Enter your name"
          className="w-full p-3 border rounded-lg text-[hsl(var(--card-foreground))] focus:outline-none cursor-not-allowed opacity-50 bg-[hsl(var(--card))] border-[hsl(var(--border))]"
        />
        <p className="text-sm text-[hsl(var(--muted-foreground))] mt-1">
          Keep it clear and descriptive so buyers quickly understand your
          product.
        </p>
      </div>

      {formData.tagline && (
        <div className="mb-6">
          <label className="block text-sm font-medium mb-1 text-[hsl(var(--card-foreground))]">
            Tagline
          </label>
          <input
            type="text"
            name="tagline"
            value={formData.tagline}
            onChange={handleChange}
            readOnly
            aria-disabled="true"
            className="w-full p-3 border rounded-lg text-[hsl(var(--card-foreground))] focus:outline-none cursor-not-allowed opacity-50 bg-[hsl(var(--card))] border-[hsl(var(--border))]"
          />
          <p className="text-sm text-[hsl(var(--muted-foreground))] mt-1">
            Shown under the title on the product page.
          </p>
        </div>
      )}

      <div className="mb-6">
        <label className="block text-sm font-medium mb-1 text-[hsl(var(--card-foreground))]">
          Product Description
        </label>
        <textarea
          name="description"
          value={formData.description}
          onChange={handleChange}
          readOnly
          className="w-full p-3 border rounded-lg text-[hsl(var(--card-foreground))] focus:outline-none cursor-not-allowed opacity-50 bg-[hsl(var(--card))] border-[hsl(var(--border))]"
        />
        <p className="text-sm text-[hsl(var(--muted-foreground))] mt-1">
          Summarize what’s included and why it’s valuable. Mention use cases and
          key highlights.
        </p>
      </div>

      {formData.listingCategory === "prompt" && (
        <div className="mb-6">
          <label className="block text-sm font-medium mb-1 text-[hsl(var(--card-foreground))]">
            Generation Model Type
          </label>
          <input
            type="text"
            name="name"
            value={formData.generationModel}
            onChange={handleChange}
            readOnly
            aria-disabled="true"
            placeholder="Enter model type"
            className="w-full p-3 border rounded-lg text-[hsl(var(--card-foreground))] focus:outline-none cursor-not-allowed opacity-50 bg-[hsl(var(--card))] border-[hsl(var(--border))]"
          />
          <p className="text-sm text-[hsl(var(--muted-foreground))] mt-1">
            The model your prompt is designed for (e.g., GPT-4o, Claude, SDXL).
          </p>
        </div>
      )}

      <div className="mb-6">
        <label className="block text-sm font-medium mb-1 text-[hsl(var(--card-foreground))]">
          Product Price
        </label>
        <input
          type="text"
          name="price"
          value={formData.price}
          onChange={handleChange}
          readOnly
          className="w-full p-3 border rounded-lg text-[hsl(var(--card-foreground))] focus:outline-none cursor-not-allowed opacity-50 bg-[hsl(var(--card))] border-[hsl(var(--border))]"
        />
        <p className="text-sm text-[hsl(var(--muted-foreground))] mt-1">
          Price is shown in credits. 1 credit ≈ 1 INR (~$0.012).
        </p>
      </div>
      {formData.discountedPrice && (
      <div className="mb-6">
        <label className="block text-sm font-medium mb-1 text-[hsl(var(--card-foreground))]">
          Discounted Price
        </label>
        <input
          type="text"
          name="discountedPrice"
          value={formData.discountedPrice}
          onChange={handleChange}
          readOnly
          className="w-full p-3 border rounded-lg text-[hsl(var(--card-foreground))] focus:outline-none cursor-not-allowed opacity-50 bg-[hsl(var(--card))] border-[hsl(var(--border))]"
        />
        <p className="text-sm text-[hsl(var(--muted-foreground))] mt-1">
          Discounted price shown to users.
        </p>
      </div>
      )}
      <div className="mb-6">
        <label className="block text-sm font-medium mb-1 text-[hsl(var(--card-foreground))]">
          Product Category
        </label>
        <input
          type="text"
          value={
            formData.productCategory?.label || formData.productCategoryLabel
          }
          readOnly
          className="w-full p-3 border rounded-lg text-[hsl(var(--card-foreground))] focus:outline-none cursor-not-allowed opacity-50 bg-[hsl(var(--card))] border-[hsl(var(--border))]"
        />
        <p className="text-sm text-[hsl(var(--muted-foreground))] mt-1">
          Helps buyers discover your product in relevant categories.
        </p>
      </div>

      <div className="mb-6">
        <label className="block text-sm font-medium mb-1 text-[hsl(var(--card-foreground))]">
          Uploaded Images
        </label>
        {formData.images && formData.images.length > 0 ? (
          <div className="flex flex-wrap gap-4">
            {formData.images.map((image, index) => (
              <Image
                key={index}
                src={image?.url ? image?.url : image?.image}
                alt="Product Image"
                className="w-32 h-32 object-cover rounded-lg"
                width={128}
                height={128}
              />
            ))}
          </div>
        ) : (
          <p className="text-[hsl(var(--muted-foreground))]">
            No images uploaded.
          </p>
        )}
        <p className="text-sm text-[hsl(var(--muted-foreground))] mt-1">
          Preview of your uploaded media. The first image is used as the
          thumbnail.
        </p>
      </div>

      <div className="mb-6">
        <label className="block text-sm font-medium mb-1 text-[hsl(var(--card-foreground))]">
          Product File
        </label>
        {formData?.product_files && (
          <div className="flex gap-2 items-center mt-3">
            <div className="relative">
              <Link href={formData?.product_files?.url} target="_blank">
                <Image
                  alt="pdf"
                  src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/PDF-icon.svg.webp`}
                  width={30}
                  height={40}
                />
              </Link>
            </div>
            <Link href={formData?.product_files?.url} target="_blank">
              <p className="text-[hsl(var(--muted-foreground))]">
                {formData.product_files?.filename
                  ? formData.product_files?.filename
                  : formData.product_files?.name}
              </p>
              Click here to view the PDF file.
            </Link>
          </div>
        )}
        <p className="text-sm text-[hsl(var(--muted-foreground))] mt-1">
          This is the file buyers will receive after purchase.
        </p>
      </div>

      {/* Submit Section */}
      <div className="flex flex-wrap justify-between mt-8 gap-3">
        <div className="flex flex-shrink-0">
          <Button
            variant="secondary"
            onClick={prevStep}
            className="px-2 py-1 text-xs sm:px-3 sm:py-2 sm:text-sm"
          >
            Previous
          </Button>
        </div>
        <div className="flex gap-3">
          <Button
            onClick={save}
            disabled={loading || isSubmitting}
            className="px-2 py-1 text-xs sm:px-3 sm:py-2 sm:text-sm"
          >
            {loading
              ? id
                ? "Updating..."
                : "Saving..."
              : id
              ? "Update"
              : "Save"}
          </Button>
          {!formData.needsApproval && (
            <button
              onClick={SubmitData}
              disabled={isSubmitting || loading}
              className="py-2 px-3 rounded-md text-white text-sm font-medium focus:outline-none bg-green-600 hover:bg-green-700 border border-green-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? "Publishing..." : "Publish"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};