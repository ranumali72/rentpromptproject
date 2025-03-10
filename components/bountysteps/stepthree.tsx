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
      [name]: type === "checkbox" ? checked : value,
    });
  };

  useEffect(() => {
    if (formData.product_files) {
      setFileUploaded(true);
    }
  }, [formData.product_files]);

  const handleFileChange = async (e) => {
    const selectedFile = e.target.files?.[0];

    if (!selectedFile) {
      toast.error("No file selected. Please choose a file.");
      return;
    }
    // console.log("selectedFile", selectedFile);
    setErrors((prevErrors) => ({
      ...prevErrors,
      product_files: "",
    }));
    setLoading(true);
    setFileUploaded(false);
    setFile(selectedFile);
    try {
      const fileFormData = new FormData();
      fileFormData.append("file", selectedFile);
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
      const uploadedFileIds = fileData.doc.id;
      setFormData((prev) => ({
        ...prev,
        product_files: uploadedFileIds,
      }));
      setErrors((prevErrors) => ({
        ...prevErrors,
        product_files: "",
      }));
      setFileUploaded(true);
    } catch (error) {
      console.error("Error uploading file:", error);
      toast.error("Failed to upload product files. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid gap-6">
      <div className="flex flex-col">
        <label className="block text-sm font-medium mb-1">Bounty Related Files:</label>
        <Input
          type="file"
          name="product_files"
          onChange={handleFileChange}
          className="w-full mx-auto border text-white border-gray-300 rounded-lg bg-dash focus:outline-none focus:ring-2 focus:ring-purple-400"
        />
        <p className="text-sm text-gray-400 mt-1 ms-1 inline-flex items-center break-words whitespace-pre-wrap">
          If you have any file that would help clarify the bounty requirements, please attach it.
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
          <Link href={"/bountytandc"} target="_blank" className="text-blue-500 hover:underline">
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
    </div>
  );
};

export default StepThree;
