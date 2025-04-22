"use client";
import React, { useEffect, useRef, useState } from "react";
// import Select from "react-select";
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
  id,
  validateStepOne,
}) => {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [tagOptions, setTagOptions] = useState([]);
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

  useEffect(() => {
    const fetchUseCases = async () => {
      try {
        const res = await fetch(`/api/useCases`);
        const data = await res.json();
        if (data?.docs) {
          const formatted = data.docs.map((item) => ({
            id: item.id,
            // value: item.slug || item.id,
            // label: item.title,
            value: item.value || item.id,
            label: item.label,
            description: item.description || "No description provided",
            price: item.price || 0,
          }));
          setTagOptions(formatted);
        }
      } catch (err) {
        console.error("Error fetching use cases:", err);
      }
    };

    fetchUseCases();
  }, []);

  const handleUseCaseSelect = (useCase) => {
    // If the selected use case is already the current one, deselect it
    if (formData.useCases[0] === useCase.id) {
      setFormData((prev) => ({
        ...prev,
        useCases: [],
        estimatedPrice: "",
      }));
    } else {
      // Otherwise, select the new use case (replacing any previous selection)
      setFormData((prev) => ({
        ...prev,
        bountyType: useCase?.value,
        useCases: [useCase.id], // Store as array with single item
        estimatedPrice: useCase.price.toString(),
      }));
    }

    // Clear error if a use case is selected
    setErrors((prev) => ({
      ...prev,
      useCases: "",
    }));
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
            className="w-full p-3 border text-white border-gray-300 rounded-lg bg-dash  focus:outline-none focus:ring-2 focus:ring-purple-400 disabled:cursor-not-allowed"
            required
            disabled={Boolean(id) && (formData.status === "pending" || formData.status === "approved")}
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
            className=" text-white bg-dash border-indigo-500 focus:outline-none focus:ring-2 focus:ring-purple-400 disabled:cursor-not-allowed disabled:opacity-100"
            style={{ overflow: "hidden", resize: "none" }}
            rows={5}
            // col={50}
            required
            disabled={Boolean(id) && (formData.status === "pending" || formData.status === "approved")}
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

      <div className="max-h-80 overflow-y-auto pr-2 space-y-2">
        {tagOptions.map((useCase) => {
          const isSelected = formData.bountyType === useCase.value; // Check first element only
          const isDisabled = id && (formData.status === "pending" || formData.status === "approved");
          return (
            <div
              key={useCase.id}
              className={`rounded-lg p-4 shadow-md cursor-pointer transition-colors duration-200 flex flex-row items-start justify-between 
                ${isSelected ? "bg-indigo-600 border-indigo-400" : "bg-dash hover:bg-dash/30"}
                ${isDisabled ? "cursor-not-allowed" : "cursor-pointer"}
              `}
              onClick={() => {if (!isDisabled) {handleUseCaseSelect(useCase);}}}
            >
              <div>
                <h4 className="text-white font-semibold">{useCase.label}</h4>
                <p className="text-sm text-gray-200 mt-1">
                  {useCase.description}
                </p>
              </div>
              <p className="text-sm text-white mt-2">
                Price: <span className="font-medium">{useCase.price}</span>
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default StepOne;
