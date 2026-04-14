"use client";
import { useEffect, useState } from "react";
import {
  Layers,
  GraduationCap,
  BookOpen,
  Code,
  Database,
  Package,
} from "lucide-react";
import { motion } from "framer-motion";

export const Step1 = ({ nextStep, setFormData, formData }) => {
  const [selectedBox, setSelectedBox] = useState(null);

  const boxDetails = [
    {
      name: "Bundle",
      values: "bundle",
      icon: Layers,
      description:
        "A collection of multiple digital assets like prompts, images, audios, or videos packaged together.",
    },
    {
      name: "Course or Guide",
      values: "course or guide",
      icon: GraduationCap,
      description:
        "Step-by-step learning content designed to teach a specific skill, concept, or workflow.",
    },
    {
      name: "E-book",
      values: "e-book",
      icon: BookOpen,
      description:
        "Beautifully crafted digital books—stories, art collections, coloring books, comics, manga, and more.",
    },
    {
      name: "Code (Agents, Workflows)",
      values: "code",
      icon: Code,
      description:
        "Ready-to-use code, AI agents, or automated workflows to solve tasks or build applications.",
    },
    {
      name: "Dataset",
      values: "dataset",
      icon: Database,
      description:
        "Structured data for AI use, including few-shot examples, contextual knowledge, or training datasets.",
    },
    {
      name: "Other Digital Products",
      values: "other digital products",
      icon: Package,
      description:
        "Any other digital content not listed above, such as templates, tools, or creative assets.",
    },
  ];

  useEffect(() => {
    const initialSelection = boxDetails.findIndex(
      (box) => box.values === formData.listingCategory,
    );
    if (initialSelection !== -1) {
      setSelectedBox(initialSelection);
    }
  }, [formData.listingCategory]);

  const handleBoxClick = (index) => {
    if (selectedBox === index) {
      // Deselect the box if clicked again
      setSelectedBox(null);
      setFormData((prevData) => ({ ...prevData, listingCategory: "" }));
      return;
    }

    // Otherwise select it and advance
    setSelectedBox(index);
    setFormData((prevData) => ({
      ...prevData,
      listingCategory: boxDetails[index].values,
    }));
    // Auto-navigate to next step with slight delay for the animation
    setTimeout(() => {
      nextStep();
    }, 400);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -15 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      className="rounded-lg max-w-full mx-auto text-white"
    >
      <div className="mb-10 text-center sm:text-left w-full">
        <h2 className="text-3xl md:text-4xl font-black text-white tracking-tight mb-3 text-wrap text-balance">
          What are you sharing?
        </h2>
        <p className="text-sm md:text-base text-white/50 font-medium text-wrap text-balance">
          Select the category that best describes your product to get started.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 mb-6">
        {boxDetails.map((box, index) => {
          const isSelected = selectedBox === index;
          return (
            <motion.div
              key={index}
              whileHover={{ y: -5, scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className={[
                "relative flex flex-col items-center justify-center p-6 sm:p-8 rounded-3xl transition-all duration-500 backdrop-blur-2xl",
                "overflow-hidden w-full h-full max-w-full cursor-pointer group",
                isSelected
                  ? "bg-white/10 border border-[hsl(var(--primary))] shadow-[0_10px_40px_rgba(var(--primary),0.2)] ring-1 ring-[hsl(var(--primary))]/50"
                  : "bg-white/[0.03] border border-white/10 hover:bg-white/[0.08] hover:border-white/20 hover:shadow-2xl hover:-translate-y-1.5",
              ].join(" ")}
              onClick={() => handleBoxClick(index)}
            >
              <div className="flex flex-col items-center justify-center gap-4 w-full h-full text-center z-10">
                <div
                  className={[
                    "p-4 rounded-full transition-all duration-500",
                    isSelected
                      ? "bg-gradient-to-br from-[hsl(var(--primary))] to-purple-500 text-white shadow-[0_0_25px_rgba(var(--primary),0.5)] scale-110"
                      : "bg-white/5 text-white/40 group-hover:text-white/90 group-hover:bg-white/10 group-hover:scale-110 group-hover:shadow-[0_0_15px_rgba(255,255,255,0.1)]",
                  ].join(" ")}
                >
                  <box.icon size={36} strokeWidth={isSelected ? 2 : 1.5} />
                </div>
                <div>
                  <div
                    className={[
                      "text-lg sm:text-xl font-extrabold tracking-wide transition-colors duration-300",
                      isSelected
                        ? "text-white"
                        : "text-white/80 group-hover:text-white",
                    ].join(" ")}
                  >
                    {box.name}
                  </div>
                  <div
                    className={[
                      "text-xs sm:text-sm mt-3 leading-relaxed text-balance font-medium transition-colors",
                      isSelected
                        ? "text-white/80"
                        : "text-white/40 group-hover:text-white/60",
                    ].join(" ")}
                  >
                    {box.description}
                  </div>
                </div>
              </div>

              {isSelected && (
                <div className="pointer-events-none absolute inset-0 rounded-2xl bg-gradient-to-br from-[hsl(var(--primary))]/5 to-transparent z-0"></div>
              )}
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
};
