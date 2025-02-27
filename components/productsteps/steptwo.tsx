"use client";
import Link from "next/link";
import { useState } from "react";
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
  const handleChange = (e) => {
    const { name, value } = e.target;

    // if (name === "price") {
    //   // Allow only numbers with an optional single decimal point and prevent negative values
    //   if (!/^\d*\.?\d{0,1}$/.test(value) || parseFloat(value) < 0) {
    //     return; // Prevent invalid input
    //   }
    // }
    if (name === "price") {
      // Ensure the input doesn't allow negative values or more than one decimal point
      if (!/^\d*\.?\d{0,1}$/.test(value)) {
        return; // Prevent invalid input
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

    // if (!formData.price || formData.price == 0) {
    //   newErrors.price = "Product Price is required and must be greater than 0.";
    // }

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
      {/* <h3 className="md:text-4xl text-2xl font-extrabold text-center mb-8">
        Step 2: Enter Product Details
      </h3> */}

      <div className="mb-5">
        <label htmlFor="" className="text-sm mb-1">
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
          Enter the product title.
        </p>
      </div>
      <div className="mb-5">
        <label htmlFor="" className="mt-4 mb-1 text-sm ">
          Product Description <span className="text-red-500">*</span>{" "}
        </label>
        <Textarea
          name="description"
          value={formData.description}
          onChange={handleChange}
          placeholder="Product Description"
          className="w-full p-3 border border-gray-300 rounded-lg bg-dash text-white focus:outline-none focus:ring-2 focus:ring-purple-400 h-35"
        ></Textarea>
        {errors.description && (
          <p className="text-sm text-red-500 mt-1">{errors.description}</p>
        )}
        <p className="text-sm text-gray-400 mt-1 ms-1 break-words whitespace-normal max-w-full">
          Highlight what makes your product unique and valuable to potential
          buyers. A thorough and engaging description can help boost your sales.
        </p>
      </div>

      <div className="mb-5">
        <label htmlFor="" className="mt-4 mb-1 text-sm">
          Product Price{" "}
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
        <p className="text-sm text-gray-400 mt-1 ms-1 inline-flex items-center">
          Enter the product price in credits. (1
          <img
            src={coinImage.src}
            alt=""
            className="h-5 w-5 inline-block mx-1"
          />
          = 1 INR ~ 0.012 USD)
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
          <button
            onClick={()=>setIsModalOpen(true)}
            className="bg-white text-indigo-800 font-semibold py-2 px-6 rounded-lg shadow-md hover:bg-slate-200 hover:shadow-lg transition-all duration-300"
          >
            Cancel
          </button>
        </div>

        <button
          onClick={handleNextStep}
          className="bg-indigo-600 text-white py-2 px-10 rounded-lg font-semibold shadow-md hover:bg-indigo-700 transition-all duration-300"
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
    {/* {isModalOpen && (
      <SpaceModal
        title=""
        description=""
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
        }}
      >
        <div className="space-y-3 py-2 pb-2">
          <p className="text-2xl font-bold">
            Are you sure you want to cancel? This will erase all your filled data.
          </p>
          <div className="pt-6 space-x-2 flex items-center justify-end">
            <Button variant="outline" onClick={() => setIsModalOpen(false)}>
              Close
            </Button>
            <Button variant="outline" onClick={handleCancel}>
              Confirm
            </Button>
          </div>
        </div>
      </SpaceModal>
    )} */}
    </>
  );
};
