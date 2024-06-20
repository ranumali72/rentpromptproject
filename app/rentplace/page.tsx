"use client"

import { rentCardData } from "@/constants";
import { Input } from "@/components/ui/input";
import RentReel from "@/components/RentReel";
import FilterComponent from "@/components/ui/filterComponent";
import { useEffect, useState } from "react";
import { modelType } from "@/payload/fields/modelType";


const initialFilters = [
  {
    title: 'Model Type',
    options: [
      { label: 'All', value: 'all', checked: true },
      { label: 'DALL·E', value: 'dall-e', checked: false },
      { label: 'GPT', value: 'gpt', checked: false },
      { label: 'Leonardo Ai', value: 'leonardo-ai', checked: false },
      { label: 'Llama', value: 'llama', checked: false },
      { label: 'Midjourney', value: 'midjourney', checked: false },
      { label: 'Stable Diffusion', value: 'stable-diffusion', checked: false },
    ],
  },
  {
    title: 'Price',
    options: [
      { label: 'Free', value: 'free', checked: false },
      { label: 'Paid', value: 'paid', checked: false },
    ],
  },
];


const RentPlace: React.FC = () => {
  const [filters, setFilters] = useState(initialFilters)
  const [filterCriteria, setFilterCriteria] = useState<{ [key: string]: string[] }>({})

  const handleClearFilters = () => {
    setFilters(initialFilters)
    setFilterCriteria({})
  }

  const handleOptionChange = (sectionTitle: string, optionValue: string, checked: boolean) => {
    const updatedFilters = filters.map((section) => {
      if (section.title === sectionTitle) {
        return {
          ...section,
          options: section.options.map((option) => {
            if (option.value === optionValue) {
              return { ...option, checked }
            }
            if (sectionTitle === 'Model Type' && option.value === 'all') {
              return { ...option, checked: false }
            }
            return option
          }),
        }
      }
      return section
    })

    setFilters(updatedFilters)

    const newFilterCriteria: { [key: string]: string[] } = {}

    updatedFilters.forEach((section) => {
      const activeOptions = section.options.filter((option) => option.checked).map((option) => option.value)
      if (activeOptions.length > 0 && activeOptions[0] !== 'all') {
        newFilterCriteria[section.title.toLowerCase().replace(' ', '')] = activeOptions
      }
    })

    setFilterCriteria(newFilterCriteria)
  }

  return (
    <div>
      <div className="flex min-h-screen">
        <aside className="sticky top-16 hidden md:flex flex-col px-16 w-60 overflow-y-auto ">
          <FilterComponent 
        sections={filters} 
        onClearFilters={handleClearFilters} 
        onOptionChange={handleOptionChange} 
      />
        </aside>

        <main className="flex-1">
          <h1 className="text-lg font-bold px-12 py-4">App Category</h1>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-1 gap-6 justify-betweens border-t-2 border-indigo-600 py-6">
            <RentReel href="" query={{}} filters={filterCriteria} />
          </div>
        </main>
      </div>
    </div>
  );
}
export default RentPlace;
