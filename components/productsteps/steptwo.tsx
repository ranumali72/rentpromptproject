"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Textarea } from "../ui/textarea";
import { Input } from "../ui/input";
import coinImage from "../../public/img/coin-png.png";
import { useRouter } from "next/navigation";
import { SpaceModal } from "@/components/SpaceModal";
import { Button } from "@/components/ui/button";
import ConfirmationModal from "../ui/dashboard/confirmdelete";

interface FormDataType {
  name: string;
  description: string;
  price: string;
}
export const Step2 = ({ nextStep, prevStep, formData, setFormData }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [errors, setErrors] = useState<Partial<FormDataType>>({});
    const router = useRouter();
    const textareaRef = useRef(null);
  const [height, setHeight] = useState("auto"); 

  // Adjust the height of the textarea based on its content
  const adjustTextareaHeight = () => {
    const textarea = textareaRef.current;
    if (textarea) {
      textarea.style.height = "auto"; 
      textarea.style.height = `${textarea.scrollHeight}px`;
      setHeight(`${textarea.scrollHeight}px`); 
    }
  };

  // Adjust height on initial render (for pre-filled content)
  useEffect(() => {
    adjustTextareaHeight();
  }, [formData.description]); 

  const handleChange = (e) => {
    const { name, value } = e.target;

    if (name === "price") {
      // Ensure the input doesn't allow negative values or more than one decimal point
      if (!/^\d*\.?\d{0,1}$/.test(value)) {
        return; 
      }

      // Prevent negative values programmatically
      if (parseFloat(value) < 0) {
        return;
      }
    }

    setFormData((prev) => ({ ...prev, [name]: value }));

    if (value.trim() !== "") {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const handleNextStep = () => {
    const newErrors: Partial<FormDataType> = {};

    // Validation logic for required fields
    if (!formData.name || formData.name.trim() === "") {
      newErrors.name = "Product Title is required.";
    }

    if (!formData.description || formData.description.trim() === "") {
      newErrors.description = "Product Description is required.";
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
    } else {
      nextStep(); // Proceed to the next step if no errors
    }
  };

  const confirmDelete = () => {
    localStorage.removeItem("productFormData");
    router.push("/dashboard");
  };

  const closeModal = () => setIsModalOpen(false);

  return (
    <>
     <div className="p-8 rounded-lg mx-auto text-gray-100">
      <div className="mb-5">
        <label htmlFor="" className="block text-sm font-medium mb-1">
          Product Title <span className="text-red-500">*</span>{" "}
        </label>
        <Input
          type="text"
          name="name"
          value={formData.name}
          onChange={handleChange}
          placeholder="Product Name"
          className="w-full p-3 border text-white border-gray-300 rounded-lg bg-dash  focus:outline-none focus:ring-2 focus:ring-purple-400"
        />
        {errors.name && (
          <p className="text-sm text-red-500 mt-1">{errors.name}</p>
        )}
        <p className="text-sm text-gray-400 mt-1 ms-1">
          Please enter the product title.
        </p>
      </div>
      <div className="mb-5">
        <label htmlFor="" className="mt-4 block text-sm font-medium mb-1">
          Please add product description <span className="text-red-500">*</span>{" "}
        </label>
        <Textarea
          name="description"
          value={formData.description}
          onChange={handleChange}
          // onInput={(e) => {
          //   const textarea = e.target as HTMLTextAreaElement;
          //   textarea.style.height = "auto";
          //   textarea.style.height = `${textarea.scrollHeight}px`;
          // }}
          // style={{ height }}
          // ref={textareaRef}
          placeholder="Product Description"
          // className={`w-full p-3 border border-gray-300 rounded-lg bg-dash text-white focus:outline-none focus:ring-2 focus:ring-purple-400  no-scrollbar`}
          className=" text-white bg-dash border-indigo-500 focus:outline-none focus:ring-2 focus:ring-purple-400"
          style={{ overflow: "hidden", resize: "none" }}
          rows={5}
        ></Textarea>
        {errors.description && (
          <p className="text-sm text-red-500 mt-1">{errors.description}</p>
        )}
        <p className="text-sm text-gray-400 mt-1 ms-1 break-words whitespace-normal max-w-full">
          Please highlight what makes your product unique and valuable to potential
          buyers. A thorough and engaging description can help boost your sales.
        </p>
      </div>

      <div className="mb-5">
        <label htmlFor="" className="mt-4 mb-1 text-sm block  font-medium ">
          Please provide product price{" "}
        </label>
        <Input
          type="number"
          name="price"
          value={formData.price}
          onChange={handleChange}
          placeholder="Price (in joules)"
          className="w-full p-3 border border-gray-300 rounded-lg bg-dash text-white focus:outline-none focus:ring-2 focus:ring-purple-400"
          autoComplete="off"
        />
        {errors.price && (
          <p className="text-sm text-red-500 mt-1">{errors.price}</p>
        )}
        <p className="text-sm text-gray-400 mt-1 ms-1  items-center break-words whitespace-pre-wrap">
          Please enter the product price in credits. (1
          <span><img
            src={coinImage.src}
            alt="coin"
            className="h-5 w-5 inline mx-1"
          /></span>
          
          = 1 INR ~ 0.012 USD)
        </p>
      </div>

      <div className="flex flex-col sm:flex-row justify-between mt-8 gap-3">
        <div className="flex gap-3">
          <button
            onClick={prevStep}
            className="bg-white text-indigo-800 font-semibold py-2 px-6 rounded-lg shadow-md hover:bg-gray-400 hover:shadow-lg transition-all duration-300"
          >
            Previous
          </button>
          <button
            onClick={()=>setIsModalOpen(true)}
            className="bg-white text-indigo-800 font-semibold py-2 px-6 rounded-lg shadow-md hover:bg-slate-200 hover:shadow-lg transition-all duration-300"
          >
            Cancel
          </button>
        </div>

        <button
          onClick={handleNextStep}
          className="bg-indigo-600 w-fit text-white py-2 px-6 rounded-lg font-semibold shadow-md hover:bg-indigo-700 transition-all duration-300"
        >
           Save & Next 
        </button>
      </div>
    </div>
    <ConfirmationModal
      component="prod2nd"
        isOpen={isModalOpen}
        onConfirm={confirmDelete}
        onCancel={closeModal}
        title="Confirm Cancel"
        message={`Are you sure you want to cancel?`}
      />
    </>
  );
};
