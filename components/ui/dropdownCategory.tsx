"use client"
import { useState } from 'react';
import SearchBar from './searchbar';

interface MenuItem {
  id: number;
  name: string;
  url: string;
}

interface Props {
  categories: MenuItem[];
}

const DropdownCategory: React.FC<Props> = ({ categories }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
    const handleSearch = (query: string) => {
        setSearchQuery(query.toLowerCase());
      };

  const toggleMenu = () => {
    setIsOpen(!isOpen);
  };

  return (
    <div className="relative flex items-center gap-2 justify-center text-left mb-10">
      <div>
      <div>
        <button
          type="button"
          className="flex w-full text-white justify-center bg-gradient-to-br from-indigo-600 to-indigo-700 rounded px-3 py-2.5 text-sm font-semibold shadow-sm ring-inset hover:bg-gray-50"
          onClick={toggleMenu}
          aria-expanded={isOpen ? 'true' : 'false'}
          aria-haspopup="true"
        >
          All Category
          <svg
            className="-mr-1 h-5 w-5 text-gray-400"
            viewBox="0 0 20 20"
            fill="currentColor"
            aria-hidden="true"
          >
            <path
              fillRule="evenodd"
              d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z"
              clipRule="evenodd"
            />
          </svg>
        </button>
      </div>

      {isOpen && (
        <div className="absolute right z-10 mt-2 w-56 origin-top-right rounded shadow-lg bg-black/[0.2] backdrop-blur-md ring-1 ring-black ring-opacity-5 focus:outline-none">
          <div className="py-1" role="none">
            {categories.map((category) => (
              <a
                key={category.id}
                href={category.url}
                className="text-white hover:bg-indigo-600 block px-4 py-2 text-sm"
                role="menuitem"
                tabIndex={-1}
              >
                {category.name}
              </a>
            ))}
          </div>
        </div>
      )}
      </div>
      <SearchBar mainheader onSearch={handleSearch} />
    </div>
  );
};

export default DropdownCategory;
