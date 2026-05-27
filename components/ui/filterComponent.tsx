"use client";

import React, { useState } from "react";
import { Button } from "./button";
import { Heading, Subheading } from "./typography";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

interface FilterOption {
  label: string;
  value: string;
  checked: boolean;
}

export interface FilterSection {
  title: string;
  key: string;
  options: FilterOption[];
}

interface FilterComponentProps {
  sections: FilterSection[];
  onClearFilters: () => void;
  onOptionChange: (
    sectionKey: string,
    optionValue: string,
    checked: boolean
  ) => void;
  displayProducts: boolean;
  onToggleDisplay: () => void;
  showDirectly?: boolean;
  onClose?: () => void;
  isMobile?: boolean;
}

const FilterComponent: React.FC<FilterComponentProps> = ({
  sections,
  onClearFilters,
  onOptionChange,
  displayProducts,
  onToggleDisplay,
  showDirectly = false,
  onClose,
  isMobile = false,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({});

  const handleCheckboxChange = (
    sectionKey: string,
    optionValue: string,
    checked: boolean
  ) => {
    onOptionChange(sectionKey, optionValue, checked);
  };

  const toggleDropdown = () => {
    setIsOpen(!isOpen);
  };

  const toggleSection = (sectionKey: string) => {
    setExpandedSections((prev) => ({
      ...prev,
      [sectionKey]: !prev[sectionKey],
    }));
  };

  const getActiveCount = (section: FilterSection) => {
    return section.options.filter(
      (opt) => 
        opt.checked && 
        opt.label.toLowerCase() !== "all" && 
        opt.value.toLowerCase() !== "all"
    ).length;
  };

  const isMobileView = isMobile;

  return (
    <div className="flex flex-col h-full">
      <div className={cn("flex-1", !showDirectly && !isOpen && "hidden lg:block")}>
        {!showDirectly && (
          <div className="flex justify-between items-center mb-3">
            <Button
              variant="default"
              size="sm"
              className="py-1.5 px-2 rounded text-xs flex-1 mr-2"
              onClick={onClearFilters}
            >
              Reset Filters
            </Button>
            <Button
              variant="secondary"
              size="sm"
              className="py-1.5 px-2 rounded text-xs w-8 h-8 p-0"
              onClick={() => {
                setIsOpen(false);
                if (onClose) {
                  onClose();
                }
              }}
              title="Close Filters"
            >
              ✕
            </Button>
          </div>
        )}

        <div className="space-y-1">
          {sections.map((section) => {
            const activeCount = getActiveCount(section);
            const isExpanded = !isMobileView || (expandedSections[section.key] ?? false);

            return (
              <div
                className={cn(
                  "border-b border-border/40 py-4 last:border-0",
                  !isMobileView && "mb-4 border-0 py-0"
                )}
                key={section.key}
              >
                {isMobileView ? (
                  <button
                    onClick={() => toggleSection(section.key)}
                    className="flex w-full items-center justify-between text-left group"
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-[11px] font-bold tracking-widest text-foreground/90 uppercase">
                        {section.title}
                      </span>
                      {activeCount > 0 && (
                        <span className="flex h-4 w-4 items-center justify-center rounded-full bg-primary/20 text-[9px] font-bold text-primary">
                          {activeCount}
                        </span>
                      )}
                    </div>
                    <div className="text-foreground/40 group-hover:text-foreground/60 transition-colors">
                      {isExpanded ? (
                        <svg width="10" height="2" viewBox="0 0 10 2" fill="none" xmlns="http://www.w3.org/2000/svg">
                          <path d="M1 1H9" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                        </svg>
                      ) : (
                        <svg width="10" height="10" viewBox="0 0 10 10" fill="none" xmlns="http://www.w3.org/2000/svg">
                          <path d="M5 1V9M1 5H9" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                        </svg>
                      )}
                    </div>
                  </button>
                ) : (
                  <div className="flex items-center gap-3 mb-2">
                    <Subheading className="font-bold mb-0">{section.title}</Subheading>
                    {activeCount > 0 && (
                      <span className="flex h-5 w-5 items-center justify-center rounded-full bg-primary/20 text-[10px] font-bold text-primary">
                        {activeCount}
                      </span>
                    )}
                  </div>
                )}

                <div
                  className={cn(
                    "mt-4 transition-all duration-300 ease-in-out",
                    isMobileView 
                      ? (isExpanded ? "max-h-[3000px] overflow-hidden" : "max-h-0 overflow-hidden mt-0")
                      : "mt-2 max-h-none overflow-visible"
                  )}
                >
                  <div className={cn(
                    "flex flex-col gap-4",
                    !isMobileView && "gap-2 mt-0"
                  )}>
                    {section.options.map((option) => (
                      <label
                        key={option.value}
                        className="flex items-center gap-3 cursor-pointer group"
                        onClick={(e) => {
                          e.preventDefault();
                          handleCheckboxChange(section.key, option.value, !option.checked);
                        }}
                      >
                        <div className={cn(
                          "w-4 h-4 rounded-full border flex items-center justify-center transition-all duration-200",
                          option.checked 
                            ? "bg-primary border-primary" 
                            : "border-border/60 bg-transparent group-hover:border-primary/50"
                        )}>
                          {option.checked && (
                            <Check className="w-2.5 h-2.5 text-white" strokeWidth={5} />
                          )}
                        </div>
                        <span className={cn(
                          "text-[13px] font-medium transition-colors duration-200",
                          option.checked ? "text-foreground" : "text-foreground/60 group-hover:text-foreground/80"
                        )}>
                          {option.label}
                        </span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default FilterComponent;