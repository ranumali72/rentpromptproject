"use client";
import { useEffect, useRef, useState } from "react";
import { Textarea } from "../ui/textarea";
import { Input } from "../ui/input";
import { useRouter } from "next/navigation";
import ConfirmationModal from "../ui/dashboard/confirmdelete";
import Select from "react-select";
import Image from "next/image";
import { Button } from "../ui/button";

const generationTypeOptions = [
  { value: "text", label: "Text" },
  { value: "image", label: "Image" },
  { value: "video", label: "Video" },
  { value: "music", label: "Music" },
  { value: "3d", label: "3D" },
];

interface FormDataType {
  name: string;
  description: string;
  price: string;
  generationType: string;
  generationModel: string;
}
export const Step2 = ({ nextStep, prevStep, formData, setFormData }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [errors, setErrors] = useState<Partial<FormDataType>>({});
  const router = useRouter();
  const textareaRef = useRef(null);
  const [height, setHeight] = useState("auto");
  const [generationModel, setGenerationModel] = useState<any>(null);
  const [generationModels, setGenerationModels] = useState([]);

  const adjustTextareaHeight = () => {
    const textarea = textareaRef.current;
    if (textarea) {
      textarea.style.height = "auto";
      textarea.style.height = `${textarea.scrollHeight}px`;
      setHeight(`${textarea.scrollHeight}px`);
    }
  };

  useEffect(() => {
    adjustTextareaHeight();
  }, [formData.description]);

  const handleTypeClick = (value) => {
    setFormData((prevData) => ({
      ...prevData,
      generationType: value,
    }));

    setErrors((prevErrors) => ({
      ...prevErrors,
      generationType: "",
    }));
  };

  const handleModelChange = (selectedOption) => {
    setGenerationModel(selectedOption || null);

    setFormData((prev) => ({
      ...prev,
      generationModel: selectedOption.name,
    }));

    setErrors((prevErrors) => ({
      ...prevErrors,
      generationModel: "",
    }));
  };

  useEffect(() => {
    const fetchModels = async () => {
      try {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/models/get-model-name`,
          {
            method: "GET",
            headers: { "Content-Type": "application/json" },
            credentials: "include",
          }
        );
        if (response.ok) {
          const models = await response.json();
          const modelsArr = models.modelsArr;
          setGenerationModels(modelsArr);

          const selected = modelsArr.find(
            (model) => model === formData.generationModel
          );
          if (selected) {
            setGenerationModel({
              name: selected,
              id: modelsArr.indexOf(selected),
            });
          }
        } else {
          console.error("Failed to fetch models.");
        }
      } catch (error) {
        console.error("Error fetching models:", error);
      }
    };

    fetchModels();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;

    if (name === "price") {
      if (!/^\d*\.?\d{0,1}$/.test(value)) return;
      if (parseFloat(value) < 0) return;
    }

    setFormData((prev) => ({ ...prev, [name]: value }));
    if (value.trim() !== "") setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const handleNextStep = (productType) => {
    const newErrors: Partial<FormDataType> = {};
    if (!formData.generationType || formData.generationType.trim() === "")
      newErrors.generationType = "Generation Type is required.";
    if (!formData.name || formData.name.trim() === "")
      newErrors.name = "Product Title is required.";
    if (!formData.description || formData.description.trim() === "")
      newErrors.description = "Product Description is required.";
    if (productType === "prompt") {
      if (!formData.generationModel || formData.generationModel.trim() === "")
        newErrors.generationModel = "Generation Model is required.";
    }
    if (Object.keys(newErrors).length > 0) setErrors(newErrors);
    else nextStep();
  };

  const confirmDelete = () => {
    localStorage.removeItem("productFormData");
    localStorage.removeItem("productFormStep");
    router.push("/dashboard");
  };

  const closeModal = () => setIsModalOpen(false);

  return (
    <>
      <div className="rounded-lg mx-auto text-gray-100 w-full max-w-full sm:max-w-2xl">
        <div className="mb-6">
          <h2 className="text-xl sm:text-2xl md:text-3xl font-bold text-[hsl(var(--card-foreground))]">
            Product Details
          </h2>
          <p className="text-sm md:text-base text-[hsl(var(--muted-foreground))] mt-1">
            Add the core information for your product. Choose a type, write a
            clear title and description, and select a generation model if
            required.
          </p>
        </div>
        <div className="mb-5">
          <label htmlFor="" className="block text-sm font-medium mb-1">
            {formData.listingCategory === "prompt"
              ? "Choose Generation Type"
              : "Choose Asset Type"}
            <span className="text-red-500">*</span>
          </label>
          <div className="flex flex-wrap gap-3 mt-2">
            {generationTypeOptions.map((option, index) => (
              <div
                key={index}
                className={`cursor-pointer px-3 sm:px-4 py-2 rounded-full border text-sm sm:text-base transition-colors ${
                  formData.generationType === option.value
                    ? "bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))] border-[hsl(var(--primary))]"
                    : "bg-[hsl(var(--muted))] text-[hsl(var(--muted-foreground))] border-[hsl(var(--border))] hover:bg-[hsl(var(--secondary))] hover:text-[hsl(var(--secondary-foreground))]"
                }`}
                onClick={() => handleTypeClick(option.value)}
              >
                {option.label}
              </div>
            ))}
          </div>
          {errors.generationType && (
            <p className="text-sm text-red-500 mt-1">{errors.generationType}</p>
          )}
          <p className="text-sm text-[hsl(var(--muted-foreground))] mt-1 ms-1 break-words whitespace-normal max-w-full">
            {formData.listingCategory === "prompt"
              ? "Please select a tag which type of response your product will generate."
              : "Please select a tag which type of Asset you want to sell."}
          </p>
        </div>

        <div className="mb-5">
          <label htmlFor="" className="mt-4 block text-sm font-medium mb-1">
            Product Title <span className="text-red-500">*</span>
          </label>
          <Input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            placeholder="Product Name"
            className="w-full p-3 border text-white border-gray-300 rounded-lg bg-dash focus:outline-none focus:ring-2 focus:ring-purple-400"
          />
          {errors.name && (
            <p className="text-sm text-red-500 mt-1">{errors.name}</p>
          )}
          <p className="text-sm text-[hsl(var(--muted-foreground))] mt-1 ms-1">
            Please enter the product title.
          </p>
        </div>

        <div className="mb-5">
          <label htmlFor="" className="mt-4 block text-sm font-medium mb-1">
            Please add product description{" "}
            <span className="text-red-500">*</span>
          </label>
          <Textarea
            name="description"
            value={formData.description}
            onChange={handleChange}
            onInput={(e) => {
              const textarea = e.target as HTMLTextAreaElement;
              textarea.style.height = "auto";
              textarea.style.height = `${textarea.scrollHeight}px`;
            }}
            style={{ height }}
            ref={textareaRef}
            placeholder="Product Description"
            className={`w-full p-3 border border-gray-300 rounded-lg bg-dash text-white focus:outline-none focus:ring-2 focus:ring-purple-400  no-scrollbar text-sm sm:text-base`}
          ></Textarea>
          {errors.description && (
            <p className="text-sm text-red-500 mt-1">{errors.description}</p>
          )}
          <p className="text-sm text-[hsl(var(--muted-foreground))] mt-1 ms-1 break-words whitespace-normal max-w-full">
            Please highlight what makes your product unique and valuable to
            potential buyers. A thorough and engaging description can help boost
            your sales.
          </p>
        </div>

        {formData.listingCategory === "prompt" && (
          <div className="mb-5">
            <label htmlFor="" className="mt-4 block text-sm font-medium mb-1">
              Generation Model <span className="text-red-500">*</span>
            </label>
            <Select
              options={generationModels.map((model, index) => ({
                id: index,
                name: model,
              }))}
              className="w-full text-sm sm:text-base rounded-lg"
              getOptionLabel={(e) => e.name}
              getOptionValue={(e) => String(e.id)}
              value={generationModel}
              onChange={handleModelChange}
              isLoading={generationModels?.length === 0}
              styles={{
                control: (base, state) => ({
                  ...base,
                  backgroundColor: "hsl(var(--card))",
                  color: "hsl(var(--card-foreground))",
                  borderColor: "hsl(var(--border))",
                  borderRadius: "50px",
                  boxShadow: state.isFocused
                    ? "0 0 0 1px hsl(var(--ring))"
                    : base.boxShadow,
                }),
                singleValue: (base) => ({
                  ...base,
                  color: "hsl(var(--card-foreground))",
                }),
                multiValueLabel: (base) => ({
                  ...base,
                  color: "hsl(var(--card-foreground))",
                }),
                placeholder: (base) => ({
                  ...base,
                  color: "hsl(var(--muted-foreground))",
                }),
                input: (base) => ({
                  ...base,
                  color: "hsl(var(--card-foreground))",
                }),
                menu: (base) => ({
                  ...base,
                  backgroundColor: "hsl(var(--card))",
                  border: "1px solid hsl(var(--border))",
                }),
                option: (base, state) => ({
                  ...base,
                  backgroundColor: state.isFocused
                    ? "hsl(var(--accent))"
                    : "hsl(var(--card))",
                  color: state.isFocused
                    ? "hsl(var(--accent-foreground))"
                    : "hsl(var(--card-foreground))",
                }),
              }}
            />
            {errors.generationModel && (
              <p className="text-sm text-red-500 mt-1">
                {errors.generationModel}
              </p>
            )}
            <p className="text-sm text-[hsl(var(--muted-foreground))] mt-1 ms-1">
              Please choose a model, on which model you want to generate your
              product.
            </p>
          </div>
        )}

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
            className="w-full p-2 sm:p-3 border border-gray-300 rounded-lg bg-dash text-white focus:outline-none focus:ring-2 focus:ring-purple-400 text-sm sm:text-base"
            autoComplete="off"
          />
          {errors.price && (
            <p className="text-sm text-red-500 mt-1">{errors.price}</p>
          )}
          <p className="text-sm text-[hsl(var(--muted-foreground))] mt-1 ms-1  items-center break-words whitespace-pre-wrap">
            Please enter the product price in credits. (1{" "}
            <span>
              <Image
                src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
                alt="coin"
                className="h-5 w-5 inline mx-1"
                width={20}
                height={20}
              />
            </span>{" "}
            = 1 INR ~ 0.012 USD)
          </p>
        </div>

        <div className="flex flex-wrap justify-between mt-8 gap-3">
          <div className="flex gap-3 flex-shrink-0">
            <Button
              variant="secondary"
              onClick={prevStep}
              className="px-2 py-1 text-xs sm:px-3 sm:py-2 sm:text-sm"
            >
              Previous
            </Button>
            <Button
              variant="secondary"
              onClick={() => setIsModalOpen(true)}
              className="px-2 py-1 text-xs sm:px-3 sm:py-2 sm:text-sm"
            >
              Cancel
            </Button>
          </div>
          <div className="flex-shrink-0">
            <Button
              onClick={() => handleNextStep(formData.listingCategory)}
              className="px-2 py-1 text-xs sm:px-3 sm:py-2 sm:text-sm"
            >
              Save & Next
            </Button>
          </div>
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
