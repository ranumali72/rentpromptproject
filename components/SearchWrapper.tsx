

"use client";
import React, { useState, useEffect, useRef } from "react";
import { toast } from "sonner";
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

const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
  e.preventDefault();
  if (inputValue.trim()) {
    const matchedSuggestion = suggestions.find(
      (suggestion) => suggestion.name.toLowerCase() === inputValue.toLowerCase()
    );
    if (matchedSuggestion) {
      window.location.href = matchedSuggestion.path; // Navigate to the matched suggestion's path
    } else {
      toast.error(`No results found for "${inputValue}"`);
    }
  }
};

  const renderSuggestions = () => {
    if (!filteredSuggestions.length) return null;

    return (
      <div className="absolute z-10 w-full bg-[#211D61] border rounded-b-md  right-0 mt-3">
        {filteredSuggestions.map((suggestion, index) => (
          <div
            key={index}
            className={`p-3 cursor-pointer bg-[#211D61] hover:bg-indigo-700 ${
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
    <form onSubmit={handleSubmit}  autoComplete="off" action="/action_page.php" className="relative w-full flex ">
      <div className="autocomplete w-full relative focus:ring-blue-500 focus:border-blue-500 px-3 py-3 border-2 border-r-0 border-indigo-600 rounded-l mt-0 focus:outline-none items-center">
        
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
          className=" text-white bg-transparent w-full focus:outline-none text-lg"
        />
         {renderSuggestions()} 
      </div>
      <button type="submit" className="autocomplete relative focus:ring-blue-500 focus:border-blue-500 px-3 py-3 border-2 border-indigo-600 rounded-r focus:outline-none items-center w-fit text-center">
        
        SEARCH

      </button>
    </form>
  );
};

export default Autocomplete;
