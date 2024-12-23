"use client";

import React, { useEffect, useState } from "react";

import Chip from "@mui/material/Chip";
import Paper from "@mui/material/Paper";
// import TagFacesIcon from "@mui/icons-material/TagFaces";
import Image from "next/image";
import { log } from "console";
import Cookies from "js-cookie";
import { toast } from "sonner";
import { Media } from "@/payload/collections/Media";
// import { styled } from "@mui/material";

// const ListItem = styled("li")(({ theme }) => ({
//   margin: theme.spacing(0.5),
// }));

// Step 1
const Step1 = ({ nextStep, setFormData, formData }) => {
  const [selectedBox, setSelectedBox] = useState(null);
  const [error, setError] = useState("");

  const boxDetails = [
    {
      name: "3D",
      imgSrc:
        "https://cdn.iconscout.com/icon/premium/png-512-thumb/3d-106-824114.png?f=webp&w=256",
    },
    {
      name: "gpt",
      imgSrc:
        "https://cdn.iconscout.com/icon/premium/png-512-thumb/chatgpt-10003416-8143577.png?f=webp&w=256",
    },
    {
      name: "image",
      imgSrc:
        "https://cdn.iconscout.com/icon/premium/png-512-thumb/image-3109656-2592807.png?f=webp&w=256",
    },
    {
      name: "video",
      imgSrc:
        "https://icons.veryicon.com/png/o/miscellaneous/play-pc-play-page/video-web-play.png",
    },
    {
      name: "music",
      imgSrc:
        "https://cdn.iconscout.com/icon/premium/png-512-thumb/music-887-537287.png?f=webp&w=256",
    },
  ];

  useEffect(() => {
    const initialSelection = boxDetails.findIndex(
      (box) => box.name === formData.product_type
    );
    if (initialSelection !== -1) {
      setSelectedBox(initialSelection);
    }
  }, [formData]);

  const handleBoxClick = (index) => {
    setSelectedBox(index);
    setError("");
    setFormData((prevData) => ({
      ...prevData,
      product_type: boxDetails[index].name,
    }));
  };

  const handleNextStep = () => {
    if (selectedBox === null) {
      setError("Please select an option.");
    } else {
      nextStep();
    }
  };
  return (
    <div className="p-8 rounded-lg max-w-4xl mx-auto text-gray-100">
      <h3 className="text-4xl font-extrabold text-center mb-8">
        Step 1: Choose a Product Type
      </h3>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-10 mb-6">
        {boxDetails.map((box, index) => (
          <div
            key={index}
            className={`relative flex flex-col items-center justify-center p-6 rounded-xl transition-all duration-300 cursor-pointer ${
              selectedBox === index
                ? "bg-indigo-900 border-violet-500 shadow-white border-b-2 border-l-2 border-t-0 border-r-0 shadow-sm scale-105"
                : "bg-indigo-900 border-violet-400 border-t-2 border-r-2 hover:scale-105 hover:shadow-lg"
            }`}
            onClick={() => handleBoxClick(index)}
          >
            <Image
              src={box.imgSrc}
              alt={box.name}
              width={64}
              height={64}
              className="mb-4 object-contain"
              loading="lazy"
            />
            <span className="text-lg font-semibold">{box.name}</span>
            {selectedBox === index && (
              <div className="absolute inset-0 rounded-xl bg-gradient-to-br from-white/20 to-white/5"></div>
            )}
          </div>
        ))}
      </div>

      {error && (
        <p className="text-red-400 text-center text-lg font-medium mb-4">
          {error}
        </p>
      )}

      <div className="flex justify-end">
        <button
          onClick={handleNextStep}
          className="bg-blue-600 text-white py-3 px-10 rounded-lg font-semibold shadow-md hover:bg-blue-700 transition-all duration-300"
        >
          Next
        </button>
      </div>
    </div>
  );
};

// Step 2
const Step2 = ({ nextStep, prevStep, formData, setFormData }) => {
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleNextStep = () => {
    if (!formData.name || !formData.description) {
      alert("Please fill all required fields.");
    } else {
      nextStep();
    }
  };

  return (
    <div className="p-8 rounded-lg max-w-4xl mx-auto text-gray-100">
      <h3 className="text-4xl font-extrabold text-center mb-8">
        Step 2: Enter Product Details
      </h3>

      <div className="grid gap-6">
        <input
          type="text"
          name="name"
          value={formData.name}
          onChange={handleChange}
          placeholder="Product Name"
          className="w-full p-4 rounded-md text-gray-900"
        />
        <textarea
          name="description"
          value={formData.description}
          onChange={handleChange}
          placeholder="Product Description"
          className="w-full p-4 rounded-md text-gray-900"
        ></textarea>
        <input
          type="number"
          name="price"
          value={formData.price}
          onChange={handleChange}
          placeholder="Price (in USD)"
          className="w-full p-4 rounded-md text-gray-900"
        />
      </div>

      <div className="flex justify-between mt-8">
        <button
          onClick={prevStep}
          className="bg-gray-500 text-white py-3 px-10 rounded-lg font-semibold shadow-md hover:bg-gray-600 transition-all duration-300"
        >
          Back
        </button>
        <button
          onClick={handleNextStep}
          className="bg-blue-600 text-white py-3 px-10 rounded-lg font-semibold shadow-md hover:bg-blue-700 transition-all duration-300"
        >
          Next
        </button>
      </div>
    </div>
  );
};

// Step 3
const Step3 = ({ nextStep, prevStep, formData, setFormData }) => {
  const [images, setImages] = useState(formData.images || []);
  const [affiliated_with, setaffiliated_with] = useState(
    formData.affiliated_with || ""
  );
  const [approval, setApproval] = useState(formData.needsApproval || false);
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
              ? [{id:mediaData.doc.id, image: mediaData.doc.url }] // Fix: Ensure image is the correct field for image URL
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

  const handleProductFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setProductFile(file);
      setFormData((prevData) => ({
        ...prevData,
        product_files: file,
      }));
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
      needsApproval: approval,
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
          Upload Images:
        </label>
        <input
          type="file"
          id="images"
          accept="image/*"
          multiple
          onChange={handleFileChange}
          className="w-full p-3 border border-gray-300 rounded-xl bg-indigo-900 text-black focus:outline-none focus:ring-2 focus:ring-purple-400"
        />
        {error && <p className="mt-2 text-sm text-red-400">{error}</p>}
        {/* {images.length > 0 && (
          <div className="mt-2">
            <p className="text-sm text-gray-200">Image Previews:</p>
            <div className="flex flex-wrap gap-3 mt-2">
              {images.map((image, index) => (
                <img
                  key={index}
                  src={image}
                  alt={Uploaded ${index}}
                  className="w-32 h-32 object-cover rounded-lg"
                />
              ))}
            </div>
          </div>
        )} */}
      </div>

      <div className="mb-5">
        <label
          htmlFor="affiliated_with"
          className="block text-sm font-medium mb-2"
        >
          Affiliated With:
        </label>
        <input
          type="text"
          id="affiliated_with"
          value={affiliated_with}
          onChange={(e) => setaffiliated_with(e.target.value)}
          placeholder="Enter affiliation"
          className="w-full p-3 border border-gray-300 rounded-xl bg-indigo-800 text-black focus:outline-none focus:ring-2 focus:ring-purple-400"
        />
      </div>

      <div className="mb-5">
        <label
          htmlFor="listingCategory"
          className="block text-sm font-medium mb-2"
        >
          Listing Category:
        </label>
        <select
          id="listingCategory"
          value={listingCategory}
          onChange={(e) => setListingCategory(e.target.value)}
          className="w-full p-3 border border-gray-300 rounded-xl bg-indigo-800 text-black focus:outline-none focus:ring-2 focus:ring-purple-400"
        >
          <option value="asset">Asset</option>
          <option value="prompt">Prompt</option>
        </select>
      </div>

      <div className="mb-5">
        <label
          htmlFor="product_files"
          className="block text-sm font-medium mb-2"
        >
          Upload Product File:
        </label>
        <input
          type="file"
          id="product_files"
          accept="application/pdf, application/zip, application/octet-stream"
          onChange={handleProductFileChange}
          className="w-full p-3 border border-gray-300 rounded-xl bg-indigo-900 text-black focus:outline-none focus:ring-2 focus:ring-purple-400"
        />
      </div>

      <div className="mb-6 flex items-center">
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
      </div>

      <div className="flex justify-between mt-6">
        <button
          onClick={prevStep}
          className="btn-primary py-2 px-6 rounded-lg shadow-md"
        >
          Previous
        </button>
        <button
          onClick={handleNext}
          className="btn-primary py-2 px-6 rounded-lg shadow-md"
        >
          Next
        </button>
      </div>
    </div>
  );
};

// Step 4 (Final Step)
const Step4 = ({ prevStep, formData, setFormData }) => {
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

    let uploadedFilesIds: string[] = [];
    // console.log("formData.product_files", formData.product_files);

    // Handle file uploads
    if (formData.product_files) {
      const fileFormData = new FormData();

      if (formData.product_files instanceof File) {
        // Single file
        fileFormData.append("file", formData.product_files);
      } else if (formData.product_files instanceof FileList) {
        // FileList (from <input type="file">)
        Array.from(formData.product_files as FileList).forEach((file) => {
          fileFormData.append("file", file);
        });
      } else if (Array.isArray(formData.product_files)) {
        // Array of files
        formData.product_files.forEach((file: File) => {
          fileFormData.append("file", file);
        });
      } else {
        console.error("Invalid product_files format");
        return;
      }

      // console.log("fileFormData", fileFormData);

      try {
        const mediaRes = await fetch(
          `${process.env.NEXT_PUBLIC_SERVER_URL}/api/product_files`,
          {
            method: "POST",
            credentials: "include",
            body: fileFormData,
          }
        );

        if (mediaRes.ok) {
          const mediaData = await mediaRes.json();
          // console.log("mediaData", mediaData);

          // Assuming response contains an array of files with `id`
          uploadedFilesIds = Array.isArray(mediaData.doc)
            ? mediaData.doc.map((file: { id: string }) => file.id)
            : mediaData.doc.id;
        } else {
          console.error("Error uploading media:");
          toast.error("Media upload failed. Please try again.");
          return; // Stop execution if media upload fails
        }
      } catch (mediaError) {
        console.error("Media upload error:", mediaError);
        toast.error("Media upload failed. Please try again.");
        return; // Stop execution if media upload fails
      }
    }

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
        product_files: uploadedFilesIds, // Include uploaded file IDs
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
      <h3 className="text-3xl font-bold text-center mb-6">
        Step 4: Confirmation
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

export default function MultiStepForm() {
  const [step, setStep] = useState(1);

  const [formData, setFormData] = useState({
    product_type: "",
    name: "",
    description: "",
    price: 0,
    category: "",
    images: [],
    affiliated_with: "",
    needsApproval: false,
    listingCategory: "asset", // Default value for the new field
    product_files: null, // New field for product files
  });
  const nextStep = () => {
    setStep(step + 1);
  };

  const prevStep = () => {
    setStep(step - 1);
  };

  // useEffect(() => {
  //   console.log("formData", formData);
  // });
  return (
    <div className="flex justify-center items-center min-h-screen ">
      <div className="max-w-3xl w-full">
        {step === 1 && (
          <Step1
            nextStep={nextStep}
            formData={formData}
            setFormData={setFormData}
          />
        )}
        {step === 2 && (
          <Step2
            nextStep={nextStep}
            prevStep={prevStep}
            formData={formData}
            setFormData={setFormData}
          />
        )}
        {step === 3 && (
          <Step3
            nextStep={nextStep}
            formData={formData}
            setFormData={setFormData}
            prevStep={prevStep}
          />
        )}
        {step === 4 && (
          <Step4
            prevStep={prevStep}
            formData={formData}
            setFormData={setFormData}
          />
        )}
      </div>
    </div>
  );
}
