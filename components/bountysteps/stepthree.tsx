"use client";
import React, { useEffect, useState } from "react";
import { toast } from "sonner";
import { Input } from "../ui/input";
import Link from "next/link";

const StepThree = ({ formData, setFormData, errors, setErrors }) => {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [fileUploaded, setFileUploaded] = useState(false);

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;

    setFormData({
      ...formData,
      [name]: type === "checkbox" ? checked : value, // Update based on input type
    });
  };

  useEffect(() => {
    // setFile(formData.product_files);
    if (formData.product_files) {
      setFileUploaded(true);
    }
    // setFormData((prev) => ({
    //   ...prev,
    //   product_files: formData?.product_files?.id,
    // }));
  }, [formData.product_files]);

  const handleFileChange = async (e) => {
    const selectedFile = e.target.files?.[0];

    if (!selectedFile) {
      toast.error("No file selected. Please choose a file.");
      return;
    }
    console.log("selectedFile", selectedFile);
    setErrors((prevErrors) => ({
      ...prevErrors,
      product_files: "", // Remove the specific error
    }));
    setLoading(true);
    setFileUploaded(false);
    setFile(selectedFile); // For displaying file name
    try {
      const fileFormData = new FormData();
      fileFormData.append("file", selectedFile);
      // console.log("fileFormData", fileFormData);

      // Uploading the file
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_SERVER_URL}/api/product_files`,
        {
          method: "POST",
          credentials: "include",
          body: fileFormData,
        }
      );

      if (!response.ok) {
        throw new Error("Failed to upload the file");
      }

      const fileData = await response.json();
      // console.log("fileData", fileData);

      // Assuming the API returns an object or array of file details
      const uploadedFileIds = fileData.doc.id; // Extract IDs
      // console.log("Uploaded File IDs:", uploadedFileIds);
      // Update formData with uploaded file IDs
      setFormData((prev) => ({
        ...prev,
        product_files: uploadedFileIds,
      }));
      setErrors((prevErrors) => ({
        ...prevErrors,
        product_files: "", // Remove the specific error
      }));
      setFileUploaded(true);
      // toast.success("File uploaded successfully!");
    } catch (error) {
      console.error("Error uploading file:", error);
      toast.error("Failed to upload product files. Please try again.");
    } finally {
      setLoading(false); // Stop the loader
    }
  };

  return (
    <div className="grid gap-6">
      {/* <h2 className="text-4xl font-extrabold text-center text-white break-words whitespace-normal">
        Step 3: Completion Details
      </h2> */}
      {/* Related Files */}
      <div className="flex flex-col">
        <label className="text-sm font-medium">Related Files:</label>
        <Input
          type="file"
          name="product_files"
          onChange={handleFileChange}
          className="w-full mx-auto border text-white border-gray-300 rounded-lg bg-dash focus:outline-none focus:ring-2 focus:ring-purple-400"
        />
         <p className="text-sm text-gray-400 mt-1 ms-1 inline-flex items-center">
          Upload if any file is required for better understanding of bounty requirements.
        </p>
        <div className="mt-2 flex flex-wrap items-center space-x-2">
          {file && (
            <p className="mt-2 text-sm text-gray-500">
              Selected file: {file.name ?? file.filename}
            </p>
          )}
          <div className="mt-2 flex items-end space-x-2">
            {loading && (
              <span className="loader border-2 border-t-indigo-500 border-gray-300 rounded-full w-5 h-5 animate-spin"></span>
            )}
            {fileUploaded && (
              <span className="text-green-500 font-medium">
                ✅ File uploaded successfully!
              </span>
            )}
            {/* {errors.product_files && (
              <p className="text-red-500 text-sm mt-0">
                {errors.product_files}
              </p>
            )} */}
          </div>
        </div>
      </div>
      <div>
        <label className="flex items-center cursor-pointer">
          <input
            type="checkbox"
            name="termsAccepted"
            checked={formData.termsAccepted || false}
            onChange={handleInputChange}
            className="mr-2"
            required
          />
           <Link
            href={"/bountytandc"}
             target="_blank"
            >
              Accept Terms and Conditions
            </Link>
        </label>
        <p className="text-sm text-gray-400 mt-1 ms-1">
          Accepting bounty terms and conditions is mandatory.
        </p>
        {errors.termsAccepted && (
          <p className="text-red-500 text-sm mt-1">{errors.termsAccepted}</p>
        )}
      </div>

      {/* Send for Approval */}
      <div>
        <label className="flex items-center cursor-pointer">
          <input
            type="checkbox"
            name="needsApproval"
            checked={formData.needsApproval}
            onChange={handleInputChange}
            className="mr-2"
            required
          />
          Send for Approval
        </label>
        <p className="text-sm text-gray-400 mt-1 ms-1">
                  Mark this as needing approval by admin.
        </p>
      </div>
    </div>
  );
};

export default StepThree;
