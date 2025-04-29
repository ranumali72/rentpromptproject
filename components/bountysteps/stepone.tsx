"use client";
import React, { useEffect, useRef, useState } from "react";
import Select from "react-select";
import { Input } from "../ui/input";
import { Textarea } from "../ui/textarea";
import { ChevronDown, ChevronUp, X } from "lucide-react";

// const tagOptions = [
//   { value: "ai/ml", label: "AI/ML" },
//   { value: "assets", label: "Assets" },
//   { value: "backend", label: "Backend" },
//   { value: "bug", label: "Bug" },
//   { value: "blockchain", label: "Blockchain" },
//   { value: "chatbot", label: "Chatbot" },
//   { value: "design", label: "Design" },
//   { value: "finetuning", label: "Finetuning" },
//   { value: "frontend", label: "Frontend" },
//   { value: "fullstack", label: "Fullstack" },
//   { value: "prompt", label: "Prompt" },
//   { value: "testing", label: "Testing" },
//   { value: "ui/ux", label: "UI/UX" },
// ];

const tagOptions = [
  {
    value: "image-analysis",
    label: "Image Analysis",
    description: "Extract structured insights from uploaded images using AI.",
    price: 25,
  },
  {
    value: "data-cleaning",
    label: "Data Cleaning",
    description: "Automate removal of duplicates and handle missing data.",
    price: 15,
  },
  {
    value: "text-summarization",
    label: "Text Summarization",
    description: "Generate concise summaries from lengthy documents.",
    price: 30,
  },
  {
    value: "image-a",
    label: "Image Analysis",
    description: "Extract structured insights from uploaded images using AI.",
    price: 25,
  },
  {
    value: "data-c",
    label: "Data Cleaning",
    description: "Automate removal of duplicates and handle missing data.",
    price: 15,
  },
  {
    value: "text-s",
    label: "Text Summarization",
    description: "Generate concise summaries from lengthy documents.",
    price: 30,
  },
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

const StepOne = ({
  formData,
  setFormData,
  errors,
  setErrors,
  validateStepOne,
}) => {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);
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

  const toggleDropdown = () => setIsDropdownOpen((prev) => !prev);

  const handleTagSelect = (value: string) => {
    setFormData((prevFormData) => {
      // Create a new array to avoid state mutation
      let updatedTags = [...prevFormData.tags];

      if (updatedTags.includes(value)) {
        // If already selected, remove it
        updatedTags = updatedTags.filter((tag) => tag !== value);
      } else {
        // If not selected, add it
        updatedTags.push(value);
      }

      return { ...prevFormData, tags: updatedTags };
    });
    if (!formData.tags.includes(value)) {
      setErrors((prevErrors) => ({
        ...prevErrors,
        tags: "",
      }));
    }
  };

  const handleClickOutside = (event) => {
    if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
      setIsDropdownOpen(false); // Close dropdown if clicked outside
    }
  };

  // Close dropdown if clicked outside
  useEffect(() => {
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const handleTagRemove = (value: string) => {
    setFormData({
      ...formData,
      tags: formData.tags.filter((tag) => tag !== value),
    });
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <div className="">
        {/* Bounty Title */}
        <div className="flex flex-col">
          <label htmlFor="title" className=" text-sm font-medium mb-1">
            Bounty Title <span className="text-red-500">*</span> :
          </label>
          <Input
            id="title"
            name="title"
            type="text"
            value={formData.title}
            onChange={handleInputChange}
            placeholder="Enter Bounty title"
            className="w-full p-3 border text-white border-gray-300 rounded-lg bg-dash  focus:outline-none focus:ring-2 focus:ring-purple-400"
            required
          />
          <p className="text-sm text-gray-400 mt-1 ms-1">
            Please enter the bounty title.
          </p>
          {errors.title && (
            <p className="text-red-500 text-sm mt-1">{errors.title}</p>
          )}
        </div>

        {/* Bounty Description */}
        <div className="flex flex-col">
          <label htmlFor="description" className=" text-sm font-medium mb-1">
            Bounty Description <span className="text-red-500">*</span> :
          </label>
          <Textarea
            id="content"
            name="content"
            placeholder="Enter Bounty Description"
            value={formData.content}
            onChange={handleInputChange}
            // className="w-full p-3 border text-white border-gray-300 rounded-lg bg-dash  focus:outline-none focus:ring-2 focus:ring-purple-400"
            className=" text-white bg-dash border-indigo-500 focus:outline-none focus:ring-2 focus:ring-purple-400"
            style={{ overflow: "hidden", resize: "none" }}
            rows={5}
            // col={50}
            required
          />
          <p className="text-sm text-gray-400 mt-1 ms-1 break-words whitespace-pre-wrap">
            Please provide a detailed description of the requirements and
            criteria needed to complete the bounty.
          </p>
          {errors.content && (
            <p className="text-red-500 text-sm mt-1">{errors.content}</p>
          )}
        </div>
      </div>

      {/* Tags */}
      <div className="flex flex-col space-y-2">
        <label className="text-sm font-medium mb-1">Select a Use Case:</label>

        {/* Scrollable selection list */}
        <div className="max-h-80 overflow-y-auto pr-2 space-y-2">
          {tagOptions.map((tag) => {
            const isSelected = formData.tag === tag.value;

            return (
              <div
                key={tag.value}
                className={`rounded-lg p-4 shadow-md cursor-pointer transition-colors duration-200 flex flex-row items-start justify-between ${
                  isSelected
                    ? "bg-indigo-600 border-indigo-400"
                    : "bg-dash hover:bg-dash/30"
                }`}
                onClick={() =>
                  setFormData((prev) => ({
                    ...prev,
                    tag: isSelected ? "" : tag.value, // toggle selection
                  }))
                }
              >
                <div>
                  <h4 className="text-white font-semibold">{tag.label}</h4>
                  <p className="text-sm text-gray-200 mt-1">
                    {tag.description}
                  </p>
                </div>
                <p className="text-sm text-white mt-2">
                  Estimated Price:{" "}
                  <span className="font-medium">{tag.price}</span>
                </p>
              </div>
            );
          })}
        </div>

        {/* Info */}
        <p className="text-sm text-gray-400 mt-1 ms-1">
          Please select the most relevant use case for your bounty.
        </p>
      </div>
    </div>
  );
};

export default StepOne;
