"use client";

import React, { useState } from "react";
import { Button } from "./button";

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
}

const FilterComponent: React.FC<FilterComponentProps> = ({
  sections,
  onClearFilters,
  onOptionChange,
  displayProducts,
  onToggleDisplay,
}) => {
  const [isOpen, setIsOpen] = useState(false);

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

  return (
    <div className="text-white justify-between">
      {/* Dropdown button for medium and small devices */}
      <div className="block lg:hidden mb-4">
        <button
          className="bg-transparent border border-white text-white py-2 px-4 rounded w-full text-sm"
          onClick={toggleDropdown}
        >
          {isOpen ? "Filters ▲" : "Filters ▼"}
        </button>
      </div>

      {/* Filters container for large devices */}
      <div
        className={`hidden lg:block ${isOpen ? "block" : "hidden"} lg:mt-0 mt-4`}
      >
        <button
          className="bg-transparent border border-white text-white py-2 px-2 rounded mb-4 w-full"
          onClick={onClearFilters}
        >
          Reset Filters ✖
        </button>
        {sections.map((section) => (
          <div className="mb-4" key={section.key}>
            <h3 className="font-bold mb-2">{section.title}</h3>
            <div className="flex flex-wrap gap-2">
              {section.options.map((option, index) => (
                <div
                  key={`${section.key}-${option.value}-${index}`}
                  className={`cursor-pointer flex items-center justify-center px-3 py-1 border rounded-lg text-xs font-semibold ${
                    option.checked
                      ? "bg-gradient-to-br from-indigo-950 via-indigo-900 to-indigo-950 text-white border-indigo-600"
                      : "bg-white text-dash border-indigo-400"
                  }`}
                  onClick={() =>
                    handleCheckboxChange(
                      section.key,
                      option.value,
                      !option.checked
                    )
                  }
                >
                  <span className="first-letter:uppercase">{option.label}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Popover for medium and small devices */}
      {isOpen && (
        <div className="lg:hidden fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-indigo-800 text-white p-4 rounded-md w-11/12 max-w-lg flex flex-col max-h-[80vh]">
            {/* Fixed Reset Filters button */}
            <button
              className="bg-transparent border border-white text-white py-2 px-4 rounded mb-4 w-full sticky top-0 bg-indigo-800 z-10"
              onClick={onClearFilters}
            >
              Reset Filters ✖
            </button>

            {/* Scrollable filters container */}
            <div
              className="flex-1 overflow-y-auto"
              style={{
                overscrollBehavior: 'contain', // Prevent page scroll when filter scroll ends
                scrollbarWidth: 'auto', // Ensure scrollbar is visible
                scrollbarColor: '#6b7280 #d1d5db', // Thumb and track colors
              }}
            >
              <style jsx>{`
                .filter-scroll::-webkit-scrollbar {
                  width: 8px;
                }
                .filter-scroll::-webkit-scrollbar-track {
                  background: #d1d5db;
                }
                .filter-scroll::-webkit-scrollbar-thumb {
                  background: #6b7280;
                  border-radius: 4px;
                }
                .filter-scroll::-webkit-scrollbar-thumb:hover {
                  background: #4b5563;
                }
              `}</style>
              <div className="grid grid-cols-2 gap-4 filter-scroll">
                {sections.map((section) => (
                  <div className="mb-4" key={section.key}>
                    <h3 className="font-bold mb-2">{section.title}</h3>
                    <div>
                      {section.options.map((option) => (
                        <label
                          className="flex items-center mb-2"
                          key={option.value}
                        >
                          <input
                            type="checkbox"
                            className="form-checkbox text-white bg-white border-gray-600"
                            checked={option.checked}
                            onChange={(e) =>
                              handleCheckboxChange(
                                section.key,
                                option.value,
                                e.target.checked
                              )
                            }
                          />
                          <span className="ml-2 first-letter:uppercase">{option.label}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Assets Type and Close buttons */}
            <div className="mt-4 sticky bottom-0 bg-indigo-800 z-10">
              <h3 className="font-bold mb-2">Assets Type</h3>
              <div className="flex items-center gap-3 mb-2">
                <Button
                  variant={`${displayProducts ? "gradient" : "white"}`}
                  className="w-full p-2 text-center rounded-lg"
                  onClick={onToggleDisplay}
                >
                  AI Apps
                </Button>
                <Button
                  variant={`${displayProducts ? "white" : "gradient"}`}
                  className="w-full p-2 text-center rounded-lg"
                  onClick={onToggleDisplay}
                >
                  Products
                </Button>
              </div>
              <button
                className="bg-transparent border border-white text-white py-2 px-4 rounded w-full"
                onClick={toggleDropdown}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default FilterComponent;