"use client"
import Link from "next/link";
import { useState } from "react";
import { Textarea } from "../ui/textarea";
import { Input } from "../ui/input";

interface FormDataType {
  name: string;
  description: string;
  price: string;
}
export const Step2 = ({ nextStep, prevStep, formData, setFormData }) => {
  const [errors, setErrors] = useState<Partial<FormDataType>>({});
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));

    if (value.trim() !== "") {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  // const handleNextStep = () => {
  //   if (!formData.name || !formData.description) {
  //     alert("Please fill all required fields.");
  //   } else {
  //     nextStep();
  //   }
  // };

  const handleNextStep = () => {
    const newErrors: Partial<FormDataType> = {};

    // Validation logic for required fields
    if (!formData.name || formData.name.trim() === "") {
      newErrors.name = "Product Title is required.";
    }

    if (!formData.description || formData.description.trim() === "") {
      newErrors.description = "Product Description is required.";
    }

    if (!formData.price || formData.price <= 0) {
      newErrors.price = "Product Price is required and must be greater than 0.";
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
    } else {
      nextStep(); // Proceed to the next step if no errors
    }
  };

  return (
    <div className="p-8 rounded-lg max-w-4xl mx-auto text-gray-100">
      <h3 className="md:text-4xl text-2xl font-extrabold text-center mb-8">
        Step 2: Enter Product Details
      </h3>

      <div className="grid gap-0">
        <label htmlFor="" className="">
          Product Title :{" "}
        </label>
        <Input
          type="text"
          name="name"
          value={formData.name}
          onChange={handleChange}
          placeholder="Product Name"
          className="w-full p-3 border text-white border-gray-300 rounded-lg bg-dash  focus:outline-none focus:ring-2 focus:ring-purple-400"
        />
        {errors.name && <p className="text-sm text-red-500 mt-1">{errors.name}</p>}
        <p className="text-sm text-gray-400 mt-1 ms-1">
          Enter the product title.
        </p>

        <label htmlFor="" className="mt-4">
          Product Description :{" "}
        </label>
        <Textarea
          name="description"
          value={formData.description}
          onChange={handleChange}
          placeholder="Product Description"
          className="w-full p-3 border border-gray-300 rounded-lg bg-dash text-white focus:outline-none focus:ring-2 focus:ring-purple-400"
        ></Textarea>
        {errors.description && (
          <p className="text-sm text-red-500 mt-1">{errors.description}</p>
        )}
        <p className="text-sm text-gray-400 mt-1 ms-1">
          Provide a brief description of the product.
        </p>

        <label htmlFor="" className="mt-4">
          Product Price :{" "}
        </label>
        <Input
          type="number"
          name="price"
          value={formData.price}
          onChange={handleChange}
          placeholder="Price (in USD)"
          className="w-full p-3 border border-gray-300 rounded-lg bg-dash text-white focus:outline-none focus:ring-2 focus:ring-purple-400"
        />
        {errors.price && <p className="text-sm text-red-500 mt-1">{errors.price}</p>}
        <p className="text-sm text-gray-400 mt-1 ms-1">
          Enter the product price.
        </p>
      </div>

      <div className="flex justify-between mt-8">
        <div className="flex gap-3">
          <button
            onClick={prevStep}
            className="bg-white text-indigo-800 font-semibold py-2 px-6 rounded-lg shadow-md hover:bg-gray-400 hover:shadow-lg transition-all duration-300"
            >
            Previous
          </button>
          <Link
            href="/dashboard"
            className="bg-white text-indigo-800 font-semibold py-2 px-6 rounded-lg shadow-md hover:bg-slate-200 hover:shadow-lg transition-all duration-300"
            >
            Cancel
          </Link>
        </div>

        <button
          onClick={handleNextStep}
          className="bg-indigo-600 text-white py-2 px-10 rounded-lg font-semibold shadow-md hover:bg-indigo-700 transition-all duration-300"
        >
          Next
        </button>
      </div>
    </div>
  );
};
