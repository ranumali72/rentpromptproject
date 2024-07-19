"use client"
import React from 'react';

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
  onOptionChange: (sectionTitle: string, optionValue: string, checked: boolean) => void;
}

const FilterComponent: React.FC<FilterComponentProps> = ({ sections, onClearFilters, onOptionChange }) => {
  const handleCheckboxChange = (sectionTitle: string, optionValue: string, checked: boolean) => {
    onOptionChange(sectionTitle, optionValue, checked);
  };

  return (
    <div className=" text-white p-4">
      <button 
        className="bg-transparent border border-white text-white py-[5px] px-1 rounded mb-4 w-28" 
        onClick={onClearFilters}
      >
        Clear Filters ✖
      </button>
      {sections.map((section) => (
        <div className="mb-4" key={section.title}>
          <h3 className="font-bold mb-2">{section.title}</h3>
          {section.options.map((option) => (
            <label className="flex items-center mb-2" key={option.value}>
              <input
                type="checkbox"
                className="form-checkbox text-white bg-zinc-800 border-zinc-600"
                checked={option.checked}
                onChange={(e) => handleCheckboxChange(section.title, option.value, e.target.checked)}
              />
              <span className="ml-2">{option.label}</span>
            </label>
          ))}
        </div>
      ))}
    </div>
  );
};

export default FilterComponent;
