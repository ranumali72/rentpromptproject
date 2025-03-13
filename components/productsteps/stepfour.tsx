"use client";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Input } from "../ui/input";
import { Textarea } from "../ui/textarea";
import CustomDropdown from "../ui/dashboard/customdropdown";
import axios from "axios";

export const Step4 = ({ prevStep, formData, setFormData }) => {
  const [loading, setLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const router = useRouter();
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

    // try {
    //   const productimg = formData.images
    //     .map((item) => {
    //       if (item.image && item.image.id) {
    //         return { image: item.image.id };
    //       } else if (item.id) {
    //         return { image: item.id };
    //       }
    //       return null;
    //     })
    //     .filter(Boolean);

    //   const productFile_id = formData.product_files?.id;
    //   const dataToSend = {
    //     ...formData,
    //     price,
    //     product_files: productFile_id,
    //     images: productimg,
    //   };

    //   let response;
    //   let isUpdate = !!id;
    //   if (isUpdate) {
    //     dataToSend.productCategory = formData.productCategory ;
    //     dataToSend.needsApproval = formData.needsApproval;
    //   }
    //   if (isUpdate) {
    //     response = await fetch(
    //       `${process.env.NEXT_PUBLIC_SERVER_URL}/api/products/${id}`,
    //       {
    //         method: "PATCH",
    //         headers: {
    //           "Content-Type": "application/json",
    //         },
    //         body: JSON.stringify(dataToSend),
    //       }
    //     );
    //   } else {
    //     response = await fetch(
    //       `${process.env.NEXT_PUBLIC_SERVER_URL}/api/products`,
    //       {
    //         method: "POST",
    //         headers: {
    //           "Content-Type": "application/json",
    //         },
    //         body: JSON.stringify(dataToSend),
    //       }
    //     );
    //   }

    //   if (!response.ok) throw new Error("Failed to save data");

    //   await response.json();

    //   if (isUpdate) {
    //     toast.success("Product Updated Successfully!");
    //   } else {
    //     toast.success("Product Created Successfully!");
    //   }
    //   localStorage.removeItem("productFormData");
      
    //   router.push("/dashboard/products");
    // }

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
      const dataToSend = {
        ...formData,
        price,
        product_files: productFile_id,
        images: productimg,
      };

      let response;
      let isUpdate = !!id;
      if (isUpdate) {
        dataToSend.productCategory = formData.productCategory ;
        dataToSend.needsApproval = formData.needsApproval;
      }
      if (isUpdate) {
        response = await fetch(
          `${process.env.NEXT_PUBLIC_SERVER_URL}/api/products/${id}`,
          {
            method: "PATCH",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify(dataToSend),
          }
        );
      } else {
        response = await fetch(
          `${process.env.NEXT_PUBLIC_SERVER_URL}/api/products`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify(dataToSend),
          }
        );
      }

      if (!response.ok) throw new Error("Failed to save data");

      await response.json();

      if (isUpdate) {
        toast.success("Product Updated Successfully!");
      } else {
        toast.success("Product Created Successfully!");
      }
      localStorage.removeItem("productFormData");
      
      router.push("/dashboard/products");
    } catch (error) {
      console.error("api error", error);
      toast.error("An error occurred while saving data.");
    } finally {
      setLoading(false);
    }
  };

  const SubmitData = async () => {
    setIsSubmitting(true);
    setFormData((prev) => ({
      ...prev,
      needsApproval: true,
    }));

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
      const dataToSend = {
        ...formData,
        price: parseFloat(formData.price),
        images: productimg,
        product_files: productFile_id,
        needsApproval: true,
      };


      let response;
      let isUpdate = !!id;
      if (isUpdate) {
        dataToSend.productCategory = formData.productCategory?.id ;
      }
      if (isUpdate) {
        response = await fetch(
          `${process.env.NEXT_PUBLIC_SERVER_URL}/api/products/${id}`,
          {
            method: "PATCH",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify(dataToSend),
          }
        );
      } else {
        response = await fetch(
          `${process.env.NEXT_PUBLIC_SERVER_URL}/api/products`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify(dataToSend),
          }
        );
      }

      if (!response.ok) throw new Error("Failed to submit data");

      await response.json();
     
      if (isUpdate) {
        toast.success("Product Updated Successfully and Sent for Approval!");
      } else {
        toast.success("Product Created Successfully and Sent for Approval");
      }
      localStorage.removeItem("productFormData");

      router.push("/dashboard/products");
    } catch (error) {
      toast.error("An error occurred during submission.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDropdownChange = (value: string) => {
    setFormData((prev) => ({
      ...prev,
      product_type: value,
    }));
  };

  const handleListingCategorySelect = (value: string) => {
    setFormData((prevData) => ({
      ...prevData,
      listingCategory: value,
    }));
  };

  return (
    <div className="p-8 mx-auto text-white">
      {/* Existing fields */}
      <div className="mb-6">
        <CustomDropdown
          label="Product Type"
          options={["3D", "GPT", "Image", "Music", "Video"]}
          selectedValue={formData.product_type}
          onSelect={handleDropdownChange}
          error={
            !formData.product_type ? "Please select a product type." : undefined
          }
          disabled
        />
      </div>

      <div className="mb-6">
        <label className="block text-sm font-medium mb-1">Product Title</label>

        <input
          type="text"
          name="name"
          value={formData.name}
          onChange={handleChange}
          readOnly
          aria-disabled="true"
          placeholder="Enter your name"
          className="w-full p-3 border border-gray-300 rounded-lg text-white focus:outline-none cursor-not-allowed opacity-50 bg-[#0b1434]"
        />
      </div>

      <div className="mb-6">
        <label className="block text-sm font-medium mb-1">
          Product Description
        </label>
        <textarea
          name="description"
          value={formData.description}
          onChange={handleChange}
          readOnly
          className="w-full p-3 border border-gray-300 rounded-lg text-white focus:outline-none cursor-not-allowed opacity-50 bg-[#0b1434]"
        />
      </div>

      <div className="mb-6">
        <label className="block text-sm font-medium mb-1">Product Price</label>
        <input
          type="text"
          name="price"
          value={formData.price}
          onChange={handleChange}
          readOnly
          className="w-full p-3 border border-gray-300 rounded-lg text-white focus:outline-none cursor-not-allowed opacity-50 bg-[#0b1434]"
        />
      </div>

      <div className="mb-6">
        <label className="block text-sm font-medium mb-1">
          Affiliated With
        </label>
        <input
          type="text"
          name="affiliated_with"
          value={formData.affiliated_with}
          onChange={handleChange}
          readOnly
          className="w-full p-3 border border-gray-300 rounded-lg text-white focus:outline-none cursor-not-allowed opacity-50 bg-[#0b1434]"
        />
      </div>
      
      <div className="mb-6">
        <label className="block text-sm font-medium mb-1">
          Product Category
        </label>
        <input
  type="text"
  value={formData.productCategory?.label || formData.productCategoryLabel}
  readOnly
  className="w-full p-3 border border-gray-300 rounded-lg text-white focus:outline-none cursor-not-allowed opacity-50 bg-[#0b1434]"
/>
      </div>

      <div className="mb-6">
        <label className="block text-sm font-medium mb-1">
          Uploaded Images
        </label>
        {formData.images && formData.images.length > 0 ? (
          <div className="flex flex-wrap gap-4">
            {formData.images.map((image, index) => (
              <img
                key={index}
                src={image?.image?.url ? image?.image?.url : image?.image}
                alt="Product Image"
                className="w-32 h-32 object-cover rounded-lg"
              />
            ))}
          </div>
        ) : (
          <p className="text-gray-500">No images uploaded.</p>
        )}
      </div>

      {/* New Fields: listingCategory and product_files */}
      <div className="mb-6">
        <CustomDropdown
          options={["Asset", "Prompt"]}
          selectedValue={formData.listingCategory}
          onSelect={handleListingCategorySelect}
          label="Listing Category"
          disabled
        />
      </div>

      <div className="mb-6">
        <label className="block text-sm font-medium mb-1">
          Product File(s)
        </label>
        <input
          type="file"
          name="product_files"
          onChange={(e) => {
            const file = e.target.files[0];
            if (file) {
              setFormData((prev) => ({
                ...prev,
                product_files: file,
              }));
            }
          }}
          disabled
          className="w-full p-3 border border-gray-300 rounded-lg text-white focus:outline-none cursor-not-allowed opacity-50 bg-[#0b1434]"
        />
        {formData.product_files && (
          <p className="mt-2 text-gray-500">
            File:{" "}
            {formData.product_files?.filename
              ? formData.product_files?.filename
              : formData.product_files?.name}
          </p>
        )}
      </div>

      {/* Submit Section */}
      <div className="flex justify-between gap-4">
        <button
          onClick={prevStep}
          className="bg-white text-indigo-800 font-semibold py-2 px-3 rounded-lg shadow-md hover:bg-slate-200 hover:shadow-lg transition-all duration-300"
        >
          Previous
        </button>
        <div className="flex gap-3">
          <button
            onClick={save}
            className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2 px-3 rounded-lg shadow-md hover:shadow-lg transition-all duration-300"
            disabled={loading || isSubmitting}
          >
            {loading
              ? id
                ? "Updating..."
                : "Saving..."
              : id
                ? "Update"
                : "Save"}
          </button>
          {
            !formData.needsApproval && (<button
              onClick={SubmitData}
              className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2 px-3 rounded-lg shadow-md hover:shadow-lg transition-all duration-300"
              disabled={isSubmitting || loading}
            >
              {isSubmitting ? "Publishing..." : "Publish"}
            </button>)
          }
          
        </div>
      </div>
    </div>
  );
};
