"use client";
import React, { useState } from "react";
import { Button } from "./button";
import { Heading, Subheading } from "./typography";
import { Check } from "lucide-react";

interface FilterOption {
  label: string;
  value: string;
  checked: boolean;
}

export interface FilterSection {
  title: string;
  options: FilterOption[];
}

interface FilterComponentProps {
  sections: FilterSection[];
  onClearFilters: () => void;
  onOptionChange: (
    sectionTitle: string,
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
// console.log("sections==>",sections)
  const handleCheckboxChange = (
    sectionTitle: string,
    optionValue: string,
    checked: boolean
  ) => {
    onOptionChange(sectionTitle, optionValue, checked);
  };

  const toggleDropdown = () => {
    setIsOpen(!isOpen);
  };

  return (
    <div className=" justify-between">
      {/* Dropdown button for medium and small devices */}
      <div className="block lg:hidden mb-4">
        <Button
          variant="default"
          className="py-2 px-4 rounded w-full text-sm"
          onClick={toggleDropdown}
        >
          {isOpen ? "Filters ▲" : "Filters ▼"}
        </Button>
      </div>

      {/* Filters container for large devices */}
      <div
        className={`hidden lg:block ${isOpen ? "block" : "hidden"} lg:mt-0 mt-4`}
      >
        <Button
          variant="default"
          className="py-2 px-2 rounded mb-4 w-full"
          onClick={onClearFilters}
        >
          Reset Filters
        </Button>
        {sections.map((section) => (
          <div className="mb-4" key={section.title}>
            <Subheading className="font-bold mb-2">{section.title}</Subheading>
            <div className="flex flex-wrap gap-2">
              {section.options.map((option) => (
                <Button
                  key={option.value}
                  variant={`${option.checked ? "default" : "secondary"}`}
                  className="py-1"
                  // className={`cursor-pointer flex items-center justify-center px-3 py-1 border rounded-lg text-xs font-semibold ${
                  //   option.checked
                  //     ? "bg-gradient-to-br from-indigo-950 via-indigo-900 to-indigo-950 text-white border-indigo-600"
                  //     : "bg-white text-dash border-indigo-400"
                  // }`}
                  onClick={() =>
                    handleCheckboxChange(
                      section.title,
                      option.value,
                      !option.checked
                    )
                  }
                >
                 <span className="first-letter:uppercase"> {option.label} </span>
                </Button>
              ))}
            </div>
          </div>
        ))}

        {/* <div className="mb-4">
          <h3 className="font-bold mb-2">Assets Type</h3>
          <div className="flex items-center mb-2">
            <button
              className={`py-2 px-4 rounded w-full ${displayProducts ? 'bg-gray-300 text-black' : 'bg-blue-500 text-white'}`}
              onClick={onToggleDisplay}
            >
              {displayProducts ? 'Show Rapps' : 'Show Products'} 
            </button>
          </div>
        </div> */}
      </div>

      {/* Popover for medium and small devices */}
      {isOpen && (
        <div className="lg:hidden fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-background text-muted-foreground p-4 rounded-md w-11/12 max-w-lg">
            <div className="flex justify-between gap-4">
              <Button
              variant="default"
              className="py-2 px-4 rounded mb-4 w-full"
              onClick={onClearFilters}
            >
              Reset Filters
            </Button>
            <Button
            variant="secondary"
              className="py-2 px-4 rounded w-full"
              onClick={toggleDropdown}
            >
              Close
            </Button>
            </div>
            
            {/* {sections.map((section) => (
              <div className="mb-4" key={section.title}>
                <h3 className="font-bold mb-2">{section.title}</h3>
                {section.options.map((option) => (
                  <label className="flex items-center mb-2" key={option.value}>
                    <input
                      type="checkbox"
                      className="form-checkbox text-white bg-white border-gray-600"
                      checked={option.checked}
                      onChange={(e) => handleCheckboxChange(section.title, option.value, e.target.checked)}
                    />
                    <span className="ml-2">{option.label}</span>
                  </label>
                ))}
              </div>
            ))} */}
            {/* <div className="grid grid-cols-2 gap-4">
              {sections.map((section) => (
                <div className="mb-4" key={section.title}>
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
                              section.title,
                              option.value,
                              e.target.checked
                            )
                          }
                        />
                        <span className="ml-2">{option.label}</span>
                      </label>
                    ))}
                  </div>
                </div>
              ))}
            </div> */}

            <div>
              <style jsx>{`
                #filterScroll::-webkit-scrollbar {
                  display: none;
                }

                #filterScroll {
                  -ms-overflow-style: none;
                  scrollbar-width: none;
                }
              `}</style>
              {/* <div className="grid grid-cols-2 gap-4">
                {sections.map((section) => (
                  <div className="mb-4" key={section.title}>
                    <Heading level={4} className="font-bold mb-2">{section.title}</Heading>
                    <div
                      id="filterScroll"
                      className="h-36 overflow-y-auto scrollbar-thin scrollbar-thumb-gray-500 scrollbar-track-gray-300"
                    >
                      {section.options.map((option) => (
                        <label
                          className="flex items-center mb-2"
                          key={option.value}
                        >
                          <input
                            type="checkbox"
                           className="w-4 h-4 appearance-none bg-background  border border-border rounded-full checked:bg-primary checked:border-primary focus:outline-none"
                            checked={option.checked}
                            onChange={(e) =>
                              handleCheckboxChange(
                                section.title,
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
              </div> */}
              <div className="grid grid-cols-2 gap-4">
  {sections.map((section) => (
    <div className="mb-4" key={section.title}>
      <Heading level={4} className="font-bold mb-2">
        {section.title}
      </Heading>
      <div
        id="filterScroll"
        className="h-36 overflow-y-auto scrollbar-thin scrollbar-thumb-gray-500 scrollbar-track-gray-300"
      >
        {section.options.map((option) => (
          <label className="flex items-center gap-2 mb-2" key={option.value}>
            <span className="relative inline-flex items-center justify-center w-5 h-5">
              <input
                type="checkbox"
                checked={option.checked}
                onChange={(e) =>
                  handleCheckboxChange(
                    section.title,
                    option.value,
                    e.target.checked
                  )
                }
                className="peer appearance-none w-full h-full bg-background border border-border rounded-full checked:bg-primary checked:border-primary focus:outline-none"
              />
              <Check
                className="absolute w-3 h-3 text-white opacity-0 peer-checked:opacity-100 transition-opacity duration-200"
                strokeWidth={3}
              />
            </span>
            <span className="first-letter:uppercase">{option.label}</span>
          </label>
        ))}
      </div>
    </div>
  ))}
</div>
            </div>

            <div className="mb-4">
              <Heading level={4} className="font-bold mb-2">
        Assets Type
      </Heading>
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
            </div>
            
          </div>
        </div>
      )}
    </div>
  );
};

export default FilterComponent;
