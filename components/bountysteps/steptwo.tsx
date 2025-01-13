import React from "react";
import { Input } from "../ui/input";

const StepTwo = ({ formData, setFormData, errors, setErrors }) => {
  const handleInputChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value } = e.target;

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

  const today = new Date().toISOString().split("T")[0];
  return (
    <div className="grid gap-6">
      <h2 className="text-4xl font-extrabold text-center text-white break-words whitespace-normal">
        Step 2: Completion Details
      </h2>
      <div className="flex flex-col">
        <label className="text-sm font-medium">Bounty Estimate Credits:</label>
        <Input
          name="estimatedPrice"
          type="number"
          value={formData.estimatedPrice || ""}
          onChange={handleInputChange}
          className="w-full p-3 border text-white border-gray-300 rounded-lg bg-dash  focus:outline-none focus:ring-2 focus:ring-purple-400"
          placeholder="Enter bounty price"
          required
        />
        {errors.estimatedPrice && (
          <p className="text-red-500 text-sm mt-1">{errors.estimatedPrice}</p>
        )}
      </div>

      <div className="flex flex-col">
        <label className="text-sm font-medium">Completion Date:</label>
        <Input
          name="completionDate"
          type="date"
          value={formData.completionDate}
          onChange={handleInputChange}
          min={today}
          className="w-full p-3 border text-white border-gray-300 rounded-lg bg-dash  focus:outline-none focus:ring-2 focus:ring-purple-400"
          required
        />
        {errors.completionDate && (
          <p className="text-red-500 text-sm mt-1">{errors.completionDate}</p>
        )}
      </div>

      <div className="flex flex-col">
        <label className="text-sm font-medium">Bounty Related to:</label>
        <select
          name="bountyType"
          value={formData.bountyType}
          onChange={handleInputChange}
          className="w-full p-3 border text-white border-gray-300 rounded-lg bg-dash  focus:outline-none focus:ring-2 focus:ring-purple-400"
          required
        >
          <option value="">Select a type</option>
          <option value="ai"> Artificial Intelligence (AI)</option>
          <option value="blockchain">Blockchain</option>
          <option value="ml">Machine Learning (ML)</option>
          <option value="mobile">Mobile Application</option>
          <option value="web">Web Application</option>
        </select>
        {errors.bountyType && (
          <p className="text-red-500 text-sm mt-1">{errors.bountyType}</p>
        )}
      </div>
    </div>
  );
};

export default StepTwo;
