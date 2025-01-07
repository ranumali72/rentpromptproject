
"use client"
import { useState } from "react";
import { toast } from "sonner";
 
export const Step4 = ({ prevStep, formData, setFormData }) => {
    const [loading, setLoading] = useState(false);
    // console.log("step 4 ", formData);
    const handleChange = (e) => {
      const { name, value } = e.target;
      setFormData((prev) => ({ ...prev, [name]: value }));
    };
  
    
    // ************************************//
    const save = async () => {
      // Ensure required fields are filled
      if (!formData.product_type || !formData.name || !formData.price) {
        alert("Please fill out all required fields.");
        return;
      }
  
      const price = parseFloat(formData.price);
      if (isNaN(price) || price <= 0) {
        alert("Please enter a valid price.");
        return;
      }
  
    //   let uploadedFilesIds: string[] = [];
    //   // console.log("formData.product_files", formData.product_files);
  
    //   // Handle file uploads
    //   if (formData.product_files) {
    //     const fileFormData = new FormData();
  
    //     if (formData.product_files instanceof File) {
    //       // Single file
    //       fileFormData.append("file", formData.product_files);
    //     } else if (formData.product_files instanceof FileList) {
    //       // FileList (from <input type="file">)
    //       Array.from(formData.product_files as FileList).forEach((file) => {
    //         fileFormData.append("file", file);
    //       });
    //     } else if (Array.isArray(formData.product_files)) {
    //       // Array of files
    //       formData.product_files.forEach((file: File) => {
    //         fileFormData.append("file", file);
    //       });
    //     } else {
    //       console.error("Invalid product_files format");
    //       return;
    //     }
  
    //     // console.log("fileFormData", fileFormData);
  
    //     try {
    //       const mediaRes = await fetch(
    //         `${process.env.NEXT_PUBLIC_SERVER_URL}/api/product_files`,
    //         {
    //           method: "POST",
    //           credentials: "include",
    //           body: fileFormData,
    //         }
    //       );
  
    //       if (mediaRes.ok) {
    //         const mediaData = await mediaRes.json();
    //         // console.log("mediaData", mediaData);
  
    //         // Assuming response contains an array of files with `id`
    //         uploadedFilesIds = Array.isArray(mediaData.doc)
    //           ? mediaData.doc.map((file: { id: string }) => file.id)
    //           : mediaData.doc.id;
    //       } else {
    //         console.error("Error uploading media:");
    //         toast.error("Media upload failed. Please try again.");
    //         return; // Stop execution if media upload fails
    //       }
    //     } catch (mediaError) {
    //       console.error("Media upload error:", mediaError);
    //       toast.error("Media upload failed. Please try again.");
    //       return; // Stop execution if media upload fails
    //     }
    //   }
  
      setLoading(true);
  
      try {
        // Add uploadedFilesIds to formData
        const productimg = formData.images.map((item: { id: string }) => ({ image: item.id}));
        // const productimg = Object.fromEntries(
        //   formData.images.map((item: { id: string }, index: number) => [
        //     index,
        //     { id: item.id },
        //   ])
        // );
  
        const dataToSend = {
          ...formData,
          price, // Ensure price is sent as a number
        //   product_files: uploadedFilesIds, // Include uploaded file IDs
          images: productimg,
        };
        // console.log("dataToSend", dataToSend);
  
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_SERVER_URL}/api/products`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify(dataToSend),
          }
        );
  
        if (!response.ok) throw new Error("Failed to save data");
  
        const responseData = await response.json();
        // console.log("Response data:", responseData);
  
        alert("Data saved successfully!");
      } catch (error) {
        console.error(error);
        alert("An error occurred while saving data.");
      } finally {
        setLoading(false);
      }
    };
  
    return (
      <div className="p-8 mx-auto text-black">
        <h3 className="md:text-3xl text-2xl font-bold text-center mb-6">
          Step 4 : Confirmation
        </h3>
  
        {/* Existing fields */}
        <div className="mb-6">
          <label className="block mb-2">Product Type</label>
          {/* <input
            type="text"
            name="product_type"
            value={formData.product_type}
            onChange={handleChange}
            className="w-full p-3 border border-gray-300 rounded-xl bg-indigo-900 text-white focus:outline-none"
          /> */}
          <select
            name="product_type"
            value={formData.product_type}
            onChange={handleChange}
            className="w-full p-3 border border-gray-300 rounded-xl bg-indigo-900 text-white focus:outline-none"
          >
            <option value="" disabled>
              Select a product type
            </option>
            <option value="3D">3D</option>
            <option value="gpt">GPT</option>
            <option value="image">Image</option>
            <option value="music">Music</option>
            <option value="video">Video</option>
          </select>
        </div>
  
        <div className="mb-6">
          <label className="block mb-2">Product Title</label>
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            className="w-full p-3 border border-gray-300 rounded-xl bg-indigo-900 text-white focus:outline-none"
          />
        </div>
  
        <div className="mb-6">
          <label className="block mb-2">Product Description</label>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleChange}
            className="w-full p-3 border border-gray-300 rounded-xl bg-indigo-900 text-white focus:outline-none"
          />
        </div>
  
        <div className="mb-6">
          <label className="block mb-2">Product Price</label>
          <input
            type="text"
            name="price"
            value={formData.price}
            onChange={handleChange}
            className="w-full p-3 border border-gray-300 rounded-xl bg-indigo-900 text-white focus:outline-none"
          />
        </div>
  
        <div className="mb-6">
          <label className="block mb-2">Product Categories</label>
          {/* <input
            type="text"
            name="category"
            value={formData.category}
            onChange={handleChange}
            className="w-full p-3 border border-gray-300 rounded-xl bg-indigo-900 text-white focus:outline-none"
          /> */}
          <select
            name="category"
            value={formData.category}
            onChange={handleChange}
            className="w-full p-3 border border-gray-300 rounded-xl bg-indigo-900 text-white focus:outline-none"
          >
            <option value="" disabled>
              Select a category
            </option>
            <option value="all">All</option>
            <option value="gpt">GPT</option>
            <option value="image">Image</option>
          </select>
        </div>
  
        <div className="mb-6">
          <label className="block mb-2">Affiliated With</label>
          <input
            type="text"
            name="affiliated_with"
            value={formData.affiliated_with}
            onChange={handleChange}
            className="w-full p-3 border border-gray-300 rounded-xl bg-indigo-900 text-white focus:outline-none"
          />
        </div>
  
        <div className="mb-6">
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
        </div>
  
        <div className="mb-6">
          <label className="block mb-2">Uploaded Images</label>
          {formData.images && formData.images.length > 0 ? (
            <div className="flex flex-wrap gap-4">
              {formData.images.map((image, index) => (
                <img
                  key={index}
                  src={image?.image}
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
          <label className="block mb-2">Listing Category</label>
          <select
            name="listingCategory"
            value={formData.listingCategory || "asset"}
            onChange={handleChange}
            className="w-full p-3 border border-gray-300 rounded-xl bg-indigo-900 text-white focus:outline-none"
          >
            <option value="asset">Asset</option>
            <option value="prompt">Prompt</option>
          </select>
        </div>
  
        <div className="mb-6">
          <label className="block mb-2">Product File(s)</label>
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
            className="w-full p-3 border border-gray-300 rounded-xl bg-indigo-900 text-white focus:outline-none"
          />
          {formData.product_files && (
            <p className="mt-2 text-gray-500">
              File: {formData.product_files.name}
            </p>
          )}
        </div>
  
        {/* Submit Section */}
        <div className="flex justify-center gap-4">
          <button
            onClick={prevStep}
            className="bg-white text-indigo-800 font-semibold py-2 px-6 rounded-lg shadow-md hover:bg-gray-400 hover:shadow-lg transition-all duration-300"
          >
            Previous
          </button>
          <button
            onClick={save}
            className="bg-blue-600 text-white font-semibold py-2 px-6 rounded-lg shadow-md hover:bg-blue-700 hover:shadow-lg transition-all duration-300"
            disabled={loading}
          >
            {loading ? "Saving..." : "Save Data"}
          </button>
        </div>
      </div>
    );
  };