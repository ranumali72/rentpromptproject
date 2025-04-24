import React, { useState } from "react";
import { Input } from "../ui/input";
import CustomBountyDropdown from "../ui/dashboard/bountydropdown";
import coinImage from "../../public/img/coin-png.png";
import { Label } from "../ui/label";
import FileUpload from "./ImageUpload";
import Link from "next/link";
import PDFUpload from "./PDFUpload";
import PdfUpload from "./PDFUpload";

const StepTwo = ({ formData, setFormData, errors, setErrors, id }) => {
  const [imageError, setImageError] = useState("");

  const handleInputChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value } = e.target;

    if (name === "estimatedPrice") {
      // Ensure the input doesn't allow negative values or more than one decimal point
      if (!/^\d*\.?\d{0,1}$/.test(value)) {
        return; // Prevent invalid input
      }

      // Prevent negative values programmatically
      if (parseFloat(value) < 0) {
        return;
      }
    }
    // Merge the existing formData with the new field value
    setFormData((prevFormData) => ({
      ...prevFormData,
      [name]: value,
    }));

    // Clear the specific error message if the field is valid
    if (value) {
      setErrors((prevErrors) => ({
        ...prevErrors,
        [name]: "", // Clear error message for the specific field
      }));
    }
  };

  const handleBountyTypeSelect = (value) => {
    setFormData({
      ...formData,
      bountyType: value,
    });
    setErrors((prevErrors) => ({
      ...prevErrors,
      bountyType: "", // Clear error message for bountyType
    }));
  };

  const bountyTypeOptions = [
    { value: "ai", label: "Artificial Intelligence (AI)" },
    { value: "blockchain", label: "Blockchain" },
    { value: "ml", label: "Machine Learning (ML)" },
    { value: "mobile", label: "Mobile Application" },
    { value: "web", label: "Web Application" },
  ];

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];

    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64Image = reader.result as string;
        // console.log("base64Image",base64Image)
        setFormData((prevData) => ({
          ...prevData,
          image: base64Image,
        }));
        // console.log('image upload')
        if (setImageError) {
          setImageError(null);
        }
        setErrors("");
      };
      reader.readAsDataURL(file);
    }
  };
  // console.log("formData step2", formData);
  const today = new Date().toISOString().split("T")[0];
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <div className=" space-y-6">
        <div className="flex flex-row gap-4 w-full">
          <div className="flex flex-col w-1/2">
            <label className="block text-sm font-medium mb-1">
              Bounty Price <span className="text-red-500">*</span> :
              <span className="inline-flex items-center gap-1"></span>
            </label>
            <Input
              name="estimatedPrice"
              type="number"
              value={formData.estimatedPrice || ""}
              onChange={handleInputChange}
              className="w-full p-3 border text-white border-gray-300 rounded-lg bg-dash  focus:outline-none focus:ring-2 focus:ring-purple-400"
              placeholder="Enter bounty price"
              required
              disabled={!!id}
              autoComplete="off"
            />
            {errors.estimatedPrice && (
              <p className="text-red-500 text-sm mt-1">
                {errors.estimatedPrice}
              </p>
            )}
            <p className="text-sm text-gray-400 mt-1 break-words whitespace-normal truncate items-center gap-1">
              Enter the bounty price in credits. <br />
              (1
              <img
                src={coinImage.src}
                alt="coin"
                className="h-5 w-5 inline-block"
              />
              = ₹1 INR ≈ $0.012 USD)
            </p>
          </div>
          <div className="flex flex-col w-1/2">
            <label className="block text-sm font-medium mb-1">
              No. of Applicants allowed <span className="text-red-500">*</span>{" "}
              :
            </label>
            <Input
              name="applicantsLimit"
              type="number"
              value={formData?.applicantsLimit || ""}
              onChange={handleInputChange}
              className="w-full p-3 border text-white border-gray-300 rounded-lg bg-dash  focus:outline-none focus:ring-2 focus:ring-purple-400"
              placeholder="Enter bounty price"
              required
              disabled={!!id}
              autoComplete="off"
            />
            {errors.estimatedPrice && (
              <p className="text-red-500 text-sm mt-1">
                {errors.estimatedPrice}
              </p>
            )}
            <p className="text-sm text-gray-400 mt-1 ms-1 break-words whitespace-normal truncate items-center">
              Enter the bounty price in credits.
            </p>
          </div>
        </div>

        <div className="flex flex-row gap-4 w-full">
          <div className="flex flex-col w-1/2">
            <label className="block text-sm font-medium mb-1">
              Bounty Expiry Date <span className="text-red-500">*</span> :
            </label>
            <Input
              name="completionDate"
              type="date"
              value={formData?.completionDate || ""}
              onChange={handleInputChange}
              min={today}
              className="w-full p-3 border text-white border-gray-300 rounded-lg bg-dash focus:outline-none focus:ring-2 focus:ring-purple-400"
              required
              onClick={(e) => (e.target as HTMLInputElement).showPicker()} // This line ensures the date picker opens on click
            />
            {errors.completionDate && (
              <p className="text-red-500 text-sm mt-1">
                {errors.completionDate}
              </p>
            )}
            <p className="text-sm text-gray-400 mt-1 ms-1 inline-flex items-center break-words whitespace-pre-wrap">
              Please specify the deadline by which the bounty must be expired.{" "}
            </p>
          </div>

          <div className="flex flex-col jus w-1/2">
            <label className="block text-sm font-medium mb-1">
              Bounty Completion Date <span className="text-red-500">*</span> :
            </label>
            <Input
              name="applyExpireDate"
              type="date"
              value={formData?.applyExpireDate || ""}
              onChange={handleInputChange}
              min={today}
              className="w-full p-3 border text-white border-gray-300 rounded-lg bg-dash focus:outline-none focus:ring-2 focus:ring-purple-400"
              required
              onClick={(e) => (e.target as HTMLInputElement).showPicker()} // This line ensures the date picker opens on click
            />
            {errors.applyExpireDate && (
              <p className="text-red-500 text-sm mt-1">
                {errors.applyExpireDate}
              </p>
            )}
            <p className="text-sm text-gray-400 mt-1 ms-1 inline-flex items-center break-words whitespace-pre-wrap">
              Please specify the deadline by which the bounty must be completed.{" "}
            </p>
          </div>
        </div>

        {/* <div className="flex flex-col">
          <CustomBountyDropdown
            label={
              <>
                Bounty Related To <span className="text-red-500">*</span> :
              </>
            }
            options={bountyTypeOptions}
            selectedValue={formData.bountyType}
            onSelect={handleBountyTypeSelect}
          />
          {errors.bountyType && (
            <p className="text-red-500 text-sm mt-1">{errors.bountyType}</p>
          )}
          <p className="text-sm text-gray-400 mt-1 ms-1 inline-flex items-center">
            Please choose the bounty category that best fits your needs.{" "}
          </p>
        </div> */}
      </div>

      <div>
        <div className="mb-4">
          <Label className="block text-sm font-semibold mb-2">
            Upload File
          </Label>

          {/* <FileUpload
            name="image"
            onChange={(file) => {
              if (file) handleImageUpload(file); // Call the base64 conversion function
            }}
            removeError={setImageError}
            className="w-full"
          /> */}
          <PdfUpload
            name="product_files"
            formdata={formData}
            setFormdata={setFormData}
            removeError={() => {
              // Clear errors if needed
            }}
          />
        </div>

        {/* {imageError && <p className="text-red-400">{imageError}</p>} */}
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
              className="text-blue-500 hover:underline"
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
      </div>
    </div>
  );
};

export default StepTwo;
