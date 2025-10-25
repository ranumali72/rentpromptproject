"use client";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import ConfirmationModal from "../ui/dashboard/confirmdelete";
import { TbPrompt, TbBoxModel, TbSettingsAutomation } from "react-icons/tb";
import { LuCassetteTape } from "react-icons/lu";
import { MdOutlineDatasetLinked } from "react-icons/md";
import { Button } from "../ui/button";

export const Step1 = ({ nextStep, setFormData, formData }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedBox, setSelectedBox] = useState(null);
  const [error, setError] = useState("");
  const router = useRouter();
  const boxDetails = [
    {
      name: "Prompt",
      values: "prompt",
      icon: TbPrompt,
      text: "",
      description: "(AI-ready prompts for text, image, code, and chatbots.)",
    },
    {
      name: "Asset",
      values: "asset",
      icon: LuCassetteTape,
      text: "",
      description:
        "(Stock visuals, UI/UX kits, 3D models, video templates, and audio assets.)",
    },
    {
      name: "Datasets (Coming Soon)",
      values: "datasets",
      icon: MdOutlineDatasetLinked,
      text: "Coming Soon",
      description:
        "(AI-ready labeled data for ML, research, web scraping, and model training.)",
    },
    {
      name: "Models (Coming Soon)",
      values: "models",
      icon: TbBoxModel,
      text: "Coming Soon",
      description:
        "(Pre-trained AI models for text, image, speech, chatbots, and computer vision.)",
    },
    {
      name: "Automation (Coming Soon)",
      values: "automation",
      icon: TbSettingsAutomation,
      text: "Coming Soon",
      description:
        "(No-code workflows, AI bots, Python scripts, and RPA for streamlining tasks.)",
    },
  ];

  useEffect(() => {
    const initialSelection = boxDetails.findIndex(
      (box) => box.values === formData.listingCategory
    );
    if (initialSelection !== -1) {
      setSelectedBox(initialSelection);
    }
  }, [formData]);

  const handleBoxClick = (index) => {
    setSelectedBox(index);
    setError("");
    setFormData((prevData) => ({
      ...prevData,
      listingCategory: boxDetails[index].values,
    }));
  };

  const handleNextStep = () => {
    if (selectedBox === null || [2, 3, 4].includes(selectedBox)) {
      setError("Please select a valid option.");
    } else {
      nextStep();
    }
  };
  const confirmDelete = () => {
    localStorage.removeItem("productFormData");
    router.push("/dashboard");
  };

  const closeModal = () => setIsModalOpen(false);
  return (
    <>
      <div className="rounded-lg max-w-full mx-auto text-white">
        <div className="mb-6">
          <h2 className="text-2xl md:text-3xl font-bold text-[hsl(var(--card-foreground))]">
            Choose Product Type
          </h2>
          {/* <p className="text-sm md:text-base text-[hsl(var(--muted-foreground))] mt-1 break-words whitespace-pre-wrap">
            Select what you’re selling: Prompts or Assets. More types coming
            soon.
          </p> */}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-10 mb-6">
          {boxDetails.map((box, index) => {
            const isDisabled = index > 1;
            const isSelected = selectedBox === index;
            return (
              <div
                key={index}
                className={[
                  "relative flex flex-col items-center justify-center p-5 rounded-xl transition-all duration-300 border",
                  "bg-[hsl(var(--card))] border-[hsl(var(--border))]",
                  "overflow-hidden w-full h-full max-w-full",
                  isDisabled
                    ? "cursor-not-allowed opacity-60"
                    : "cursor-pointer hover:scale-105 hover:shadow-lg",
                  isSelected
                    ? "ring-2 ring-[hsl(var(--primary))] border-[hsl(var(--primary))]"
                    : "",
                ].join(" ")}
                onClick={() => !isDisabled && handleBoxClick(index)}
                aria-disabled={isDisabled}
              >
                <div className="flex flex-col items-center justify-center gap-3 w-full h-full break-words whitespace-pre-wrap">
                  <box.icon size={60} />
                  <div className="text-lg font-semibold capitalize text-[hsl(var(--card-foreground))]">
                    {box.name}
                  </div>
                  <div className="text-sm text-center mt-2 text-muted-foreground ">
                    {box.description}
                  </div>
                </div>
                {isSelected && (
                  <div className="pointer-events-none absolute inset-0 rounded-xl bg-gradient-to-br from-white/10 to-transparent"></div>
                )}
                {isDisabled && (
                  <div className="absolute top-2 right-2">
                    <span className="rounded-full bg-white/10 text-white/90 text-[10px] px-2 py-1 border border-white/20">
                      Coming Soon
                    </span>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {error && (
          <p className="text-red-400 text-center text-lg font-medium mb-4">
            {error}
          </p>
        )}

        <div className="flex justify-between">
          <Button
            variant="secondary"
            onClick={() => setIsModalOpen(true)}
            className="px-2 py-1 text-xs sm:px-3 sm:py-2 sm:text-sm"
          >
            Cancel
          </Button>
          <Button
            onClick={handleNextStep}
            className="px-2 py-1 text-xs sm:px-3 sm:py-2 sm:text-sm"
          >
            Save & Next
          </Button>
        </div>
      </div>
      <ConfirmationModal
        component="prod1st"
        isOpen={isModalOpen}
        onConfirm={confirmDelete}
        onCancel={closeModal}
        title="Confirm Cancel"
        message={`Are you sure you want to cancel?`}
      />
    </>
  );
};
