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
        setFormData((prevData) => ({
          ...prevData,
          image: base64Image,
        }));
        if (setImageError) {
          setImageError(null);
        }
        setErrors("");
      };
      reader.readAsDataURL(file);
    }
  };
  const today = new Date().toISOString().split("T")[0];
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <div className=" space-y-6">
        <div className="flex flex-row gap-4 w-full">
          <div className="flex flex-col w-1/2">
            <label htmlFor="estimatedPrice" className="block text-sm font-medium mb-1">
              Bounty Price <span className="text-red-500">*</span> :
              <span className="inline-flex items-center gap-1"></span>
            </label>
            <Input
              id="estimatedPrice"
              name="estimatedPrice"
              type="number"
              value={formData.estimatedPrice || ""}
              onChange={(e) => {
                const value = e.target.value;
                const newPrice = parseFloat(value);
                const oldPrice = parseFloat(formData.estimatedPrice || "0");

                if (isNaN(newPrice)) return;

                if (formData.status === "approved") {
                  // Only allow increase
                  if (newPrice >= oldPrice) {
                    setFormData((prev) => ({
                      ...prev,
                      estimatedPrice: value,
                    }));
                    setErrors((prevErrors) => ({
                      ...prevErrors,
                      estimatedPrice: "",
                    }));
                  } else {
                    setErrors((prevErrors) => ({
                      ...prevErrors,
                      estimatedPrice: "You cannot decrease the bounty price after approval.",
                    }));
                  }
                } else {
                  setFormData((prev) => ({
                    ...prev,
                    estimatedPrice: value,
                  }));
                  setErrors((prevErrors) => ({
                    ...prevErrors,
                    estimatedPrice: "",
                  }));
                }
              }}
              className="w-full p-3 border text-white border-gray-300 rounded-lg bg-dash  focus:outline-none focus:ring-2 focus:ring-purple-400"
              placeholder="Enter bounty price"
              required
              disabled={formData.status === "pending"}
              autoComplete="off"
            />
            {errors.estimatedPrice && (
              <p className="text-red-500 text-sm mt-1 break-words whitespace-normal">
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
              placeholder="Enter applicants limit"
              required
              disabled={Boolean(id) && (formData.status === "pending" || formData.status === "approved")}
              autoComplete="off"
            />
            {errors.applicantsLimit && (
              <p className="text-red-500 text-sm mt-1 break-words whitespace-normal">
                {errors.applicantsLimit}
              </p>
            )}
            <p className="text-sm text-gray-400 mt-1 ms-1 break-words whitespace-normal truncate items-center">
              Enter the applicants limit, how much users can apply to your bounty.
            </p>
          </div>
        </div>

        <div className="flex flex-row gap-4 w-full">
          <div className="flex flex-col w-1/2">
            <label className="block text-sm font-medium mb-1">
              Bounty Completion Date <span className="text-red-500">*</span> :
            </label>
            <Input
              name="completionDate"
              type="date"
              value={formData?.completionDate || ""}
              onChange={(e) => {
                const newDate = e.target.value;
                const currentDate = formData.completionDate;
        
                if (formData.status === "approved") {
                  if (!currentDate || new Date(newDate) > new Date(currentDate)) {
                    setFormData((prev) => ({
                      ...prev,
                      completionDate: newDate,
                    }));
                    setErrors((prevErrors) => ({
                      ...prevErrors,
                      completionDate: "",
                    }));
                  } else {
                    setErrors((prevErrors) => ({
                      ...prevErrors,
                      completionDate: "You can only increase the completion timeline.",
                    }));
                  }
                } else {
                  setFormData((prev) => ({
                    ...prev,
                    completionDate: newDate,
                  }));
                  setErrors((prevErrors) => ({
                    ...prevErrors,
                    completionDate: "",
                  }));
                }
              }}
              min={today}
              className="w-full p-3 border text-white border-gray-300 rounded-lg bg-dash focus:outline-none focus:ring-2 focus:ring-purple-400"
              required
              disabled={formData.status === "pending"}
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

          <div className="flex flex-col w-1/2">
            <label className="block text-sm font-medium mb-1">
              Bounty Expiry Date <span className="text-red-500">*</span> :
            </label>
            <Input
              name="applyExpireDate"
              type="date"
              value={formData?.applyExpireDate || ""}
              onChange={(e) => {
                const newDate = e.target.value;
                const currentDate = formData.applyExpireDate;
        
                if (formData.status === "approved") {
                  if (!currentDate || new Date(newDate) > new Date(currentDate)) {
                    setFormData((prev) => ({
                      ...prev,
                      applyExpireDate: newDate,
                    }));
                    setErrors((prevErrors) => ({
                      ...prevErrors,
                      applyExpireDate: "",
                    }));
                  } else {
                    // Show error if user tries to decrease the timeline
                    setErrors((prevErrors) => ({
                      ...prevErrors,
                      applyExpireDate: "You can only increase the expiry timeline.",
                    }));
                  }
                } else {
                  setFormData((prev) => ({
                    ...prev,
                    applyExpireDate: newDate,
                  }));
                  setErrors((prevErrors) => ({
                    ...prevErrors,
                    applyExpireDate: "",
                  }));
                }
              }}
              min={today}
              className="w-full p-3 border text-white border-gray-300 rounded-lg bg-dash focus:outline-none focus:ring-2 focus:ring-purple-400"
              required
              disabled={formData.status === "pending"}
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
            disabled={Boolean(id) && (formData.status === "pending" || formData.status === "approved")}
          />
        </div>

        {/* {imageError && <p className="text-red-400">{imageError}</p>} */}
        <div>
          <label className={`flex items-center cursor-pointer ${
      id && formData.status === "pending" ? "opacity-70 cursor-not-allowed" : ""
    }`}>
            <input
              type="checkbox"
              name="termsAccepted"
              checked={
                (id && formData.status === "pending")
                  ? true
                  : formData.termsAccepted || false
              }
              onChange={handleInputChange}
              className="mr-2"
              required
              disabled={id && formData.status === "pending"}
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
