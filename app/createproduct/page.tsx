"use client";

import React, { useState } from "react";
import { styled } from "@mui/material/styles";
import Chip from "@mui/material/Chip";
import Paper from "@mui/material/Paper";
import TagFacesIcon from "@mui/icons-material/TagFaces";

const ListItem = styled("li")(({ theme }) => ({
  margin: theme.spacing(0.5),
}));

// Step 1
const Step1 = ({ nextStep }) => {
  const [selectedBox, setSelectedBox] = useState(null);
  const [error, setError] = useState("");

  const boxDetails = [
    {
      name: "3D",
      imgSrc: "https://www.freeiconspng.com/thumbs/3d-icon/3d-icon-0.png",
    },
    {
      name: "GPT",
      imgSrc:
        "https://freebiehive.com/wp-content/uploads/2023/02/ChatGPT-Logo-PNG-364x205.jpg",
    },
    {
      name: "Image",
      imgSrc:
        "https://static.vecteezy.com/system/resources/previews/011/621/738/non_2x/image-picture-icon-design-template-free-vector.jpg",
    },
    {
      name: "Video",
      imgSrc:
        "https://icons.veryicon.com/png/o/miscellaneous/play-pc-play-page/video-web-play.png",
    },
    {
      name: "Music",
      imgSrc:
        "https://icons.veryicon.com/png/o/miscellaneous/resume-breakpoint-simple-line-mark/music-435.png",
    },
  ];

  const handleBoxClick = (index) => {
    setSelectedBox(index);
    setError("");
  };

  const handleNextStep = () => {
    if (selectedBox === null) {
      setError("Please select an option.");
    } else {
      nextStep(selectedBox);
    }
  };

  return (
    <div className="p-8 rounded-lg   max-w-4xl mx-auto text-gray-100">
      <h3 className="text-4xl font-extrabold text-center mb-8">
        Step 1: Choose a Product Type
      </h3>

      {/* Grid Layout */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-10 mb-6">
        {boxDetails.sort().map((box, index) => (
          <div
            key={index}
            className={`relative flex flex-col items-center justify-center p-6 rounded-xl transition-all duration-300 cursor-pointer  ${
              selectedBox === index
                ? "bg-indigo-900 border-violet-500 shadow-white border-b-2 border-l-2  border-t-0 border-r-0 shadow-sm scale-105"
                : "bg-indigo-900 border-violet-400 border-t-2 border-r-2 hover:scale-105 hover:shadow-lg"
            }`}
            onClick={() => handleBoxClick(index)}
          >
            {/* Icon */}
            <img
              src={box.imgSrc}
              alt={box.name}
              className="w-16 h-16 mb-4 object-contain"
            />
            {/* Label */}
            <span className="text-lg font-semibold">{box.name}</span>
            {/* Decorative Glow */}
            {selectedBox === index && (
              <div className="absolute inset-0 rounded-xl bg-gradient-to-br from-white/20 to-white/5"></div>
            )}
          </div>
        ))}
      </div>

      {/* Error Message */}
      {error && (
        <p className="text-red-400 text-center text-lg font-medium mb-4">
          {error}
        </p>
      )}

      {/* Next Button */}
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
const Step2 = ({ nextStep, prevStep }) => {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [categories, setCategories] = useState([]);
  const [categoryInput, setCategoryInput] = useState("");
  const [error, setError] = useState("");

  // Default Categories
  const defaultCategories = [
    "All",
    "Awareness",
    "Visual Arts",
    "Crafts",
    "Writing and Publishing",
    "Animation",
    "Music and Audio",
    "Event and Experimential Arts",
    "Educational Arts",
    "Cultural and Heritage Arts",
  ];

  const handleDelete = (chipToDelete) => {
    setCategories((chips) =>
      chips.filter((chip) => chip.key !== chipToDelete.key)
    );
  };

  const handleAddCategory = () => {
    if (categoryInput.trim()) {
      setCategories([
        ...categories,
        { key: categories.length, label: categoryInput.trim() },
      ]);
      setCategoryInput("");
    }
  };

  const handleDefaultCategoryClick = (label) => {
    if (!categories.some((cat) => cat.label === label)) {
      setCategories([...categories, { key: categories.length, label }]);
    }
  };

  const handleNextStep = () => {
    if (categories.length === 0) {
      setError("Please add at least one category.");
      return;
    }
    setError("");
    nextStep();
  };

  return (
    <div className="p-8 mt-14 rounded-lg  mx-auto text-white">
      <h3 className="text-3xl font-bold text-center mb-6">
        Step 2 : Product Details
      </h3>

      {/* Title Input */}
      <div className="mb-5">
        <label htmlFor="title" className="block text-sm font-medium mb-2">
          Product Title
        </label>
        <input
          type="text"
          id="title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Enter Product Title"
          className="w-full p-3 border border-gray-300 rounded-xl bg-indigo-900 text-black focus:outline-none "
        />
      </div>

      {/* Description Input */}
      <div className="mb-5">
        <label htmlFor="description" className="block text-sm font-medium mb-2">
          Description
        </label>
        <textarea
          id="description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Enter Product Description"
          className="w-full p-3 h-32 border border-gray-300 rounded-xl bg-indigo-900 text-black focus:outline-none "
        />
      </div>

      {/* Price Input */}
      <div className="mb-5">
        <label htmlFor="price" className="block text-sm font-medium mb-2">
          Price
        </label>
        <input
          type="number"
          id="price"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          placeholder="Enter Price"
          className="w-full p-3 border border-gray-300 rounded-xl bg-indigo-800 text-black focus:outline-none "
        />
      </div>

      {/* Default Categories */}
      <div className="mb-5">
        <label className="block text-sm font-medium mb-2">
          Select Categories
        </label>
        <div className="flex flex-wrap gap-2">
          {defaultCategories.map((cat, index) => (
            <Chip
              key={index}
              label={cat}
              onClick={() => handleDefaultCategoryClick(cat)}
              className="cursor-pointer bg-gray-200 hover:bg-gray-300  bg-gradient-to-r from-blue-400 via-indigo-400 to-gray-400 border border-gray-400 hover:border-gray-500 rounded-lg"
            />
          ))}
        </div>
      </div>

      {/* Categories Input */}
      <div className="mb-5">
        {categories.length > 0 && (
          <>
            <label
              htmlFor="category"
              className="block text-sm font-medium mb-2"
            >
              Selected
            </label>
            <div className="mb-3">
              <Paper
                sx={{
                  display: "flex",
                  flexWrap: "wrap",
                  listStyle: "none",
                  p: 0.5,
                  m: 0,
                  // backgroundColor: "transparent",
                }}
                component="ul"
              >
                {categories.map((data) => (
                  <ListItem key={data.key}>
                    <Chip
                      label={data.label}
                      onDelete={() => handleDelete(data)}
                    />
                  </ListItem>
                ))}
              </Paper>
            </div>
          </>
        )}
        {/* <div className="flex gap-3">
          <input
            type="text"
            value={categoryInput}
            onChange={(e) => setCategoryInput(e.target.value)}
            placeholder="Add a Category"
            className="flex-1 p-3 border border-gray-300 rounded-xl bg-indigo-900 text-black focus:outline-none focus:ring-2 focus:ring-purple-400"
          />
          <button
            onClick={handleAddCategory}
            className="bg-purple-600 text-white py-2 px-6 rounded-lg shadow-md hover:bg-purple-700 hover:shadow-lg transition-all duration-300"
          >
            Add
          </button>
        </div> */}
      </div>

      {/* Error Message */}
      {error && <p className="text-red-500 text-sm mb-4">{error}</p>}

      {/* Navigation Buttons */}
      <div className="flex justify-between mt-6">
        <button
          onClick={prevStep}
          className="bg-white text-indigo-800 font-semibold py-2 px-6 rounded-lg shadow-md hover:bg-gray-400 hover:shadow-lg transition-all duration-300"
        >
          Previous
        </button>
        <button
          onClick={handleNextStep}
          className="bg-blue-600 font-semibold text-white py-2 px-6 rounded-lg shadow-md hover:bg-blue-700 hover:shadow-lg transition-all duration-300"
        >
          Next
        </button>
      </div>
    </div>
  );
};

// Step 3
const Step3 = ({ nextStep, prevStep }) => {
  const [image, setImage] = useState(null);
  const [affiliated, setAffiliated] = useState("");
  const [approval, setApproval] = useState(false);
  const [error, setError] = useState("");

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file && file.type.startsWith("image/")) {
      setImage(file);
      setError("");
    } else {
      setImage(null);
      setError("Please select a valid image file.");
    }
  };

  return (
    <div className=" p-8  shadow-sm mx-auto text-white">
      <h3 className="text-3xl font-bold text-center mb-6">
        Step 3: Product Details
      </h3>

      {/* Image Upload */}
      <div className="mb-5">
        <label htmlFor="image" className="block text-sm font-medium mb-2">
          Upload Image:
        </label>
        <input
          type="file"
          id="image"
          accept="image/*"
          onChange={handleFileChange}
          className="w-full p-3 border border-gray-300 rounded-xl bg-indigo-900 text-black focus:outline-none focus:ring-2 focus:ring-purple-400"
        />
        {error && <p className="mt-2 text-sm text-red-400">{error}</p>}
        {image && (
          <p className="mt-2 text-sm text-gray-200">
            Selected file: {image.name}
          </p>
        )}
      </div>

      {/* Affiliation */}
      <div className="mb-5">
        <label htmlFor="affiliated" className="block text-sm font-medium mb-2">
          Affiliated With:
        </label>
        <input
          type="text"
          id="affiliated"
          value={affiliated}
          onChange={(e) => setAffiliated(e.target.value)}
          placeholder="Enter affiliation"
          className="w-full p-3 border border-gray-300 rounded-xl bg-indigo-800 text-black focus:outline-none focus:ring-2 focus:ring-purple-400"
        />
      </div>

      {/* Approval Checkbox */}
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
          className="bg-white text-indigo-800 font-semibold py-2 px-6 rounded-lg shadow-md hover:bg-gray-400 hover:shadow-lg transition-all duration-300"
        >
          Previous
        </button>
        <button
          onClick={nextStep}
          className="bg-blue-600 font-semibold text-white py-2 px-6 rounded-lg shadow-md hover:bg-blue-700 hover:shadow-lg transition-all duration-300"
        >
          Next
        </button>
      </div>
    </div>
  );
};

// Step 4 (Final Step)
const Step4 = ({ prevStep }) => {
  const save = () => {
    window.location.href = "/"; // Redirect to the home screen
  };

  return (
    <div className=" p-8 shadow-sm mx-auto text-white">
      <h3 className="text-3xl font-bold text-center mb-6">
        Step 4: Confirmation
      </h3>
      <p className="text-center mb-6">
        Your form has been successfully submitted!
      </p>
      <div className="flex justify-center gap-4">
        <button
          onClick={prevStep}
          className="bg-white text-indigo-800 font-semibold py-2 px-6 rounded-lg shadow-md hover:bg-gray-400 hover:shadow-lg transition-all duration-300"
        >
          Previous
        </button>
        <button
          onClick={save}
          className="bg-white text-indigo-800 font-semibold py-2 px-6 rounded-lg shadow-md hover:bg-gray-400 hover:shadow-lg transition-all duration-300"
        >
          Save
        </button>
      </div>
    </div>
  );
};

export default function MultiStepForm() {
  const [step, setStep] = useState(1);

  const nextStep = () => {
    setStep(step + 1);
  };

  const prevStep = () => {
    setStep(step - 1);
  };

  return (
    <div className="flex justify-center items-center min-h-screen ">
      <div className="max-w-3xl w-full">
        {step === 1 && <Step1 nextStep={nextStep} />}
        {step === 2 && <Step2 nextStep={nextStep} prevStep={prevStep} />}
        {step === 3 && <Step3 nextStep={nextStep} prevStep={prevStep} />}
        {step === 4 && <Step4 prevStep={prevStep} />}
      </div>
    </div>
  );
}
