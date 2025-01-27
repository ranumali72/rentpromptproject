"use client";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Input } from "../ui/input";
import { Textarea } from "../ui/textarea";
import CustomDropdown from "../ui/dashboard/customdropdown";

export const Step4 = ({ prevStep, formData, setFormData }) => {
  const [loading, setLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const router = useRouter();
  const searchParams = useSearchParams(); // Use this to get query parameters
  const id = searchParams.get("Id");
  // console.log("step 4 ", formData);
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // ************************************//
  const save = async () => {
    const price = parseFloat(formData.price);

    setLoading(true);

    try {
      const productimg = formData.images
        .map((item) => {
          if (item.image && item.image.id) {
            // Keep existing images (from the API response format)
            return { image: item.image.id };
          } else if (item.id) {
            // Include new images (uploaded locally)
            return { image: item.id };
          }
          return null; // Filter out invalid entries
        })
        .filter(Boolean);
      const productFile_id = formData.product_files?.id;
      // console.log("productimg", productimg);
      const dataToSend = {
        ...formData,
        price,
        product_files: productFile_id,
        images: productimg,
      };
      // console.log("dataToSend", dataToSend);

      let response;
      if (id) {
        // If id exists in the query parameters, perform an update (PUT request)
        response = await fetch(
          `${process.env.NEXT_PUBLIC_SERVER_URL}/api/products/${id}`,
          {
            method: "PATCH", // Use PUT to update the existing product
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify(dataToSend),
          }
        );
      } else {
        // If id does not exist, perform a new product creation (POST request)
        response = await fetch(
          `${process.env.NEXT_PUBLIC_SERVER_URL}/api/products`,
          {
            method: "POST", // Use POST to create a new product
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify(dataToSend),
          }
        );
      }

      if (!response.ok) throw new Error("Failed to save data");

      const responseData = await response.json();
      // console.log("Response data:", responseData);

      toast.success("Data saved successfully! ");
      router.push("/dashboard/products");
    } catch (error) {
      console.error("api error", error);
      toast.error("An error occurred while saving data.");
    } finally {
      setLoading(false);
    }
  };

  const SubmitData = async () => {
    setIsSubmitting(true); // Start Submit button loading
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
      // console.log("productimg publish", productimg);
      const dataToSend = {
        ...formData,
        price: parseFloat(formData.price),
        images: productimg,
        product_files: productFile_id,
        needsApproval: true,
      };
      // console.log("Data to send:", dataToSend);
      // const response = await fetch(
      //   `${process.env.NEXT_PUBLIC_SERVER_URL}/api/products`,
      //   {
      //     method: "POST",
      //     headers: {
      //       "Content-Type": "application/json",
      //     },
      //     body: JSON.stringify(dataToSend),
      //   }
      // );

      let response;
      if (id) {
        // If id exists, perform an update (PUT request)
        response = await fetch(
          `${process.env.NEXT_PUBLIC_SERVER_URL}/api/products/${id}`,
          {
            method: "PATCH", // Use PUT to update the existing product
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify(dataToSend),
          }
        );
      } else {
        // If id does not exist, perform a new product creation (POST request)
        response = await fetch(
          `${process.env.NEXT_PUBLIC_SERVER_URL}/api/products`,
          {
            method: "POST", // Use POST to create a new product
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify(dataToSend),
          }
        );
      }

      if (!response.ok) throw new Error("Failed to submit data");

      const responseData = await response.json();
      toast.success("Data submitted successfully! Send for approve...");
      // console.log("Response Data:", responseData);
      router.push("/dashboard/products");
    } catch (error) {
      // console.error("Error Submitting Data:", error);
      toast.error("An error occurred during submission.");
    } finally {
      setIsSubmitting(false); // Stop Submit button loading
    }
  };
  const handleDropdownChange = (value: string) => {
    setFormData((prev) => ({
      ...prev,
      product_type: value,
    }));
  };
  const handleCategorySelect = (value: string) => {
    setFormData((prevData) => ({
      ...prevData,
      category: value,
    }));
  };
  const handleListingCategorySelect = (value: string) => {
    setFormData((prevData) => ({
      ...prevData,
      listingCategory: value,
    }));
  };
  // console.log("formdata", formData);
  return (
    <div className="p-8 mx-auto text-white">
      {/* <h3 className="md:text-4xl text-2xl font-bold text-center mb-6">   
        Step 4: Confirmation
      </h3> */}

      {/* Existing fields */}
      <div className="mb-6">
        {/* <label className="block mb-2">Product Type :</label> */}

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
        <label className="block mb-1 text-sm">Product Title :</label>
        {/* <Input
          type="text"
          name="name"
          value={formData.name}
          onChange={handleChange}
          readOnly
          className="w-full p-3 border border-gray-300 rounded-lg bg-dash text-white focus:outline-none cursor-not-allowed opacity-50"
        /> */}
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
        <label className="block mb-1 text-sm">Product Description :</label>
        <textarea
          name="description"
          value={formData.description}
          onChange={handleChange}
          readOnly
          // className="w-full p-3 border border-gray-300 rounded-lg bg-dash text-white focus:outline-none"
          className="w-full p-3 border border-gray-300 rounded-lg text-white focus:outline-none cursor-not-allowed opacity-50 bg-[#0b1434]"
        />
      </div>

      <div className="mb-6">
        <label className="block mb-1 text-sm">Product Price :</label>
        <input
          type="text"
          name="price"
          value={formData.price}
          onChange={handleChange}
          readOnly
          // className="w-full p-3 border border-gray-300 rounded-lg bg-dash text-white focus:outline-none"
          className="w-full p-3 border border-gray-300 rounded-lg text-white focus:outline-none cursor-not-allowed opacity-50 bg-[#0b1434]"
        />
      </div>

      {/* <div className="mb-6">
        <CustomDropdown
        options={["All", "GPT", "Image"]}
        selectedValue={formData.category}
        onSelect={handleCategorySelect}
        label="Category"
        error={!formData.category ? "Please select a category" : ""}
      />
      </div> */}

      <div className="mb-6">
        <label className="block mb-1 text-sm">Affiliated With :</label>
        <input
          type="text"
          name="affiliated_with"
          value={formData.affiliated_with}
          onChange={handleChange}
          readOnly
          // className="w-full p-3 border border-gray-300 rounded-lg bg-dash text-white focus:outline-none"
          className="w-full p-3 border border-gray-300 rounded-lg text-white focus:outline-none cursor-not-allowed opacity-50 bg-[#0b1434]"
        />
      </div>

      {/* <div className="mb-6">
        <label className="block mb-2">Send for Approval</label>
        <input
          type="checkbox"
          name="needsApproval"
          checked={formData.needsApproval}
          onChange={(e) =>
            setFormData((prev) => ({
              ...prev,
              needsApproval: e.target.checked,
            }))
          }
          className="h-5 w-5 border-gray-300 rounded focus:ring-indigo-500"
        />
      </div> */}

      <div className="mb-6">
        <label className="block mb-1 text-sm">Uploaded Images :</label>
        {formData.images && formData.images.length > 0 ? (
          <div className="flex flex-wrap gap-4">
            {formData.images.map((image, index) => (
              <img
                key={index}
                src={image?.image?.url ? image?.image?.url : image?.image}
                // alt={Uploaded ${index}}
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
        <label className="block mb-1 text-sm">Product File(s) :</label>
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
          // className="w-full border border-gray-300 rounded-lg bg-dash text-white focus:outline-none"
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
            disabled={loading}
          >
            {loading ? "Saving..." : "Save"}
          </button>
          <button
            onClick={SubmitData}
            className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2 px-3 rounded-lg shadow-md hover:shadow-lg transition-all duration-300"
            disabled={isSubmitting} // Disable during any loading state
          >
            {isSubmitting ? "Publishing..." : "Publish"}
          </button>
        </div>
      </div>
    </div>
  );
};
