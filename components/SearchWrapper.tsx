

"use client";
import React, { useState, useEffect, useRef } from "react";
// Define the interfaces here
interface SuggestionItem {
  name: string;
  path: string;
}

interface AutocompleteProps {
  suggestions: SuggestionItem[];
}

const Autocomplete: React.FC<AutocompleteProps> = ({ suggestions }) => {
  const [inputValue, setInputValue] = useState("");
  const [filteredSuggestions, setFilteredSuggestions] = useState<
    SuggestionItem[]
  >([]);
  const [currentFocus, setCurrentFocus] = useState<number>(-1);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleDocumentClick = (e: MouseEvent) => {
      if (inputRef.current && !inputRef.current.contains(e.target as Node)) {
        closeAllLists();
      }
    };

    document.addEventListener("click", handleDocumentClick);
    return () => {
      document.removeEventListener("click", handleDocumentClick);
    };
  }, []);

  const closeAllLists = () => {
    setFilteredSuggestions([]);
    setCurrentFocus(-1);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setInputValue(val);
    if (!val) {
      setFilteredSuggestions([]);
      return;
    }

    const filtered = suggestions.filter(
      (suggestion) =>
        suggestion.name.substr(0, val.length).toUpperCase() ===
        val.toUpperCase()
    );
    setFilteredSuggestions(filtered);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown") {
      setCurrentFocus((prev) => (prev + 1) % filteredSuggestions.length);
    } else if (e.key === "ArrowUp") {
      setCurrentFocus(
        (prev) =>
          (prev - 1 + filteredSuggestions.length) % filteredSuggestions.length
      );
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (currentFocus > -1) {
        setInputValue(filteredSuggestions[currentFocus].name);
        closeAllLists();
        window.location.href = filteredSuggestions[currentFocus].path;
      }
    }
  };

  const handleClick = (suggestion: SuggestionItem) => {
    setInputValue(suggestion.name);
    closeAllLists();
    // Navigate to the suggestion's path
    window.location.href = suggestion.path;
  };

 // Prevent programmatic focus by overriding the focus method
 useEffect(() => {
  if (inputRef.current) {
    // Override the default focus method to prevent programmatic focus
    const originalFocus = inputRef.current.focus;
    inputRef.current.focus = () => {
      console.warn("Programmatic focus is disabled for this input.");
    };

    // Optionally, prevent the input from being focusable by tabbing
    inputRef.current.tabIndex = -1;
  }
}, []);

  const renderSuggestions = () => {
    if (!filteredSuggestions.length) return null;

    return (
      <div className="absolute z-10 w-full bg-[#211D61] border rounded-b-md  right-0 mt-2">
        {filteredSuggestions.map((suggestion, index) => (
          <div
            key={index}
            className={`p-2 cursor-pointer bg-[#211D61] hover:bg-indigo-700 ${
              index === currentFocus ? "bg-blue-500 text-white" : "bg-[#211D61] rounded-md"
            }`}
            onClick={() => handleClick(suggestion)}
          >
            <strong>{suggestion.name.substr(0, inputValue.length)}</strong>
            {suggestion.name.substr(inputValue.length)}
            <input type="hidden" value={suggestion.name} />
          </div>
        ))}
      </div>
    );
  };

  return (
    <form autoComplete="off" action="/action_page.php" className="relative w-full">
      <div className="autocomplete w-full relative focus:ring-blue-500 focus:border-blue-500 px-3 py-2  border border-gray-300 rounded mt-0 focus:outline-none items-center">
        
        <input
          ref={inputRef}
          id="myInput"
          type="text"
          name="myCountry"
          placeholder="Search here..."
          value={inputValue}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
         // onFocus={handleFocus} // Prevent focus event
          className=" text-white bg-transparent w-full pl-6 focus:outline-none text-lg"
        />
        <div className="absolute inset-y-0 start-0 flex items-center pointer-events-none">
            <svg
              className="w-6 h-4 ps-3 text-gray-500 dark:text-gray-400 "
              aria-hidden="true"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 20 20"
            >
              <path
                stroke="currentColor"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="m19 19-4-4m0-7A7 7 0 1 1 1 8a7 7 0 0 1 14 0Z"
              ></path>
            </svg>
          </div>
         {renderSuggestions()} 
      </div>
    </form>
  );
};

export default Autocomplete;
