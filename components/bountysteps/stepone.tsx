import React from "react";
import Select from "react-select";
import { Input } from "../ui/input";
import { Textarea } from "../ui/textarea";

const tagOptions = [
  { value: "ai/ml", label: "AI/ML" },
  { value: "assets", label: "Assets" },
  { value: "backend", label: "Backend" },
  { value: "bug", label: "Bug" },
  { value: "blockchain", label: "Blockchain" },
  { value: "chatbot", label: "Chatbot" },
  { value: "design", label: "Design" },
  { value: "finetuning", label: "Finetuning" },
  { value: "frontend", label: "Frontend" },
  { value: "fullstack", label: "Fullstack" },
  { value: "prompt", label: "Prompt" },
  { value: "testing", label: "Testing" },
  { value: "ui/ux", label: "UI/UX" },
];

const customStyles = {
  control: (base) => ({
    ...base,
    backgroundColor: "#302d7e", // Dark background for the input field
  }),
  menu: (base) => ({
    ...base,
    backgroundColor: "#302d7e", // Dark background for the dropdown menu
  }),
  option: (base, state) => ({
    ...base,
    backgroundColor: state.isFocused ? "#131056" : "#302d7e", // Darker background on hover
    color: state.isFocused ? "#ffffff" : "#e0e0e0", // White text on hover, light gray text otherwise
    cursor: "pointer",
  }),
};

const StepOne = ({ formData, setFormData, errors, setErrors ,validateStepOne}) => {
  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;

    setFormData({
      ...formData,
      [name]: value,
    });

    if (value) {
      setErrors((prevErrors) => ({
        ...prevErrors,
        [name]: "", // Clear error message for the specific field
      }));
    }
  };

  const handleSelectChange = (selectedOptions) => {
    setFormData({
      ...formData,
      tags: selectedOptions.map((option) => option.value),
    });

    setErrors((prevErrors) => ({
      ...prevErrors,
      tags: "", // Clear the tags error
    }));
  };

  return (
    <div className="grid gap-6">
      <h2 className="text-4xl font-extrabold text-center text-white mb-8">
        Step 1: Basic Details
      </h2>

      {/* Bounty Title */}
      <div className="flex flex-col">
        <label htmlFor="title" className="text-sm font-medium">
          Bounty Title:
        </label>
        <Input
          id="title"
          name="title"
          type="text"
          value={formData.title}
          onChange={handleInputChange}
          placeholder="Bounty title"
          className="w-full p-3 border text-white border-gray-300 rounded-lg bg-dash  focus:outline-none focus:ring-2 focus:ring-purple-400"
          required
        />
        <p className="text-sm text-gray-400 mt-1 ms-1">
          Enter the bounty title.
        </p>
        {errors.title && (
          <p className="text-red-500 text-sm mt-1">{errors.title}</p>
        )}
      </div>

      {/* Bounty Description */}
      <div className="flex flex-col">
        <label htmlFor="description" className="text-sm font-medium mb-1">
          Bounty Description:
        </label>
        <Textarea
          id="content"
          name="content"
          value={formData.content}
          onChange={handleInputChange}
          className="w-full p-3 border text-white border-gray-300 rounded-lg bg-dash  focus:outline-none focus:ring-2 focus:ring-purple-400"
          rows={3}
          required
        />
        <p className="text-sm text-gray-400 mt-1 ms-1">
          Provide a brief description of the bounty..
        </p>
        {errors.content && (
          <p className="text-red-500 text-sm mt-1">{errors.content}</p>
        )}
      </div>

      <div className="flex flex-col">
        <label className="text-sm font-medium">Tags:</label>
        <Select
          isMulti
          options={tagOptions}
          onChange={handleSelectChange}
          value={tagOptions.filter((option) =>
            formData.tags.includes(option.value)
          )}
          className="bg-dash"
          styles={customStyles}
        />
        {errors.tags && (
          <p className="text-red-500 text-sm mt-1">{errors.tags}</p>
        )}
      </div>
    </div>
  );
};

export default StepOne;
