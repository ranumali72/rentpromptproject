"use client";
import { globalSearch, SearchResult } from "@/app/utils/search"; // SearchResult interface import karein
import Image from "next/image";
import React, { useState, useEffect, useRef, useCallback } from "react";
import { toast } from "sonner";

// Simple debounce function
function debounce<T extends (...args: any[]) => any>(fn: T, delay: number) {
  let timeout: NodeJS.Timeout;
  return (...args: Parameters<T>) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => fn(...args), delay);
  };
}

const Autocomplete = () => {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const loggedQueryRef = useRef<string | null>(null);
  // --- ANALYTICS HELPERS ---
  const isGibberish = (text: string) => {
    const lower = text.toLowerCase();
    // 1. Repeating characters like "aaaa" or "ffff" (more than 3)
    if (/(.)\1{3,}/.test(lower)) return true;
    
    // 2. Alphabetical runs like "abcdef" or "zyxwv" (length > 4)
    // Simple heuristic: check if substring exists in alphabet string
    const alphabet = "abcdefghijklmnopqrstuvwxyz";
    if (lower.length > 4 && (alphabet.includes(lower) || alphabet.split('').reverse().join('').includes(lower))) return true;

    // 3. No vowels in long strings (e.g. "sdfghjk") - allow simple acronyms < 5 chars
    if (lower.length > 4 && !/[aeiouy]/.test(lower)) return true;

    // 4. Common keyboard mash patterns (simple partial list)
    const mashing = ['qwerty', 'asdfg', 'zxcvb'];
    if (mashing.some(m => lower.includes(m))) return true;

    return false;
  };

  const debouncedZeroResults = useCallback(
    debounce(async (q: string) => {
        // Strict Zero Result Logic (User Requested: > 5 chars + No Gibberish)
        // We log "Unmet Demand" only if we are VERY sure it's a real word.
        if (q.trim().length > 5 && !isGibberish(q)) {
             if (loggedQueryRef.current !== q) {
                console.log("Analytics: Zero Results (High Confidence) Logged for:", q);
                globalSearch(q, true).catch(e => console.error("Analytics log failed", e));
                loggedQueryRef.current = q;
            }
        }
    }, 2000),
    []
  );

  // UI Search Debounce (Fast) - 300ms
  const debouncedUI = useCallback(
    debounce(async (q: string) => {
      // Logic for fetching results
       if (!q.trim() || q.trim().length < 2) {
        setResults([]);
        setIsLoading(false);
        setIsDropdownOpen(false);
        return;
      }
      setIsLoading(true);
      setIsDropdownOpen(true);
      try {
        const data = await globalSearch(q, false); // Explicitly DON'T log via API param initially
        setResults(data);

        // --- INTERACTION ANALYTICS: ZERO RESULTS ---
        // Trigger the slow debounce. If user backspaces quickly, this timer gets cancelled/overwritten by next call.
        if (data.length === 0) {
            debouncedZeroResults(q);
        }

      } catch (err: any) {
        toast.error(err.message || "Search failed");
        setResults([]);
      } finally {
        setIsLoading(false);
      }
    }, 300),
    []
  );

  useEffect(() => {
    // Determine if we should trigger search
    if (query.trim().length > 0 || (query.trim().length === 0 && results.length > 0) ) {
        debouncedUI(query);
    } else {
        setResults([]);
        setIsLoading(false);
        setIsDropdownOpen(false);
        loggedQueryRef.current = null; // Reset on clear
    }
  }, [query, debouncedUI]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    
    // Manual Submit is distinct intent. 
    // We log it unless it's obvious gibberish (e.g. keyboard mash)
    if (!isGibberish(query)) {
        if (loggedQueryRef.current !== query) {
             console.log("Analytics: Manual Submit Logged for:", query);
             globalSearch(query, true).catch(e => console.error("Manual log failed", e));
             loggedQueryRef.current = query;
        }
    }
    
    if (results.length > 0 && results[0]?.url) {
       window.location.href = results[0].url;
    } else if (!isLoading) {
      toast.error(`No results found for "${query}"`);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newQuery = e.target.value;
    setQuery(newQuery);
     // Reset logged state if user changes query significantly? 
     // Actually, let the debounce handle it. 
     // If user types "AI" (Logs) -> "AI G" (New Query) -> "AI Gen" (New Query)
     // Yes, every distinct string that settles is a new query.
  };

  // Naya function query clear karne ke liye
  const handleClearQuery = () => {
    setQuery("");
    setResults([]);
    setIsDropdownOpen(false);
    inputRef.current?.focus(); // Optional: input field par wapas focus karein
    loggedQueryRef.current = null;
  };

  // Auto-focus the input when the component mounts
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        inputRef.current && !inputRef.current.contains(event.target as Node) &&
        dropdownRef.current && !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsDropdownOpen(false);
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, []);


  return (
    <form onSubmit={handleSubmit} className="relative w-full flex">
      {/* Input field aur clear button ke liye wrapper */}
      <div className="relative flex-grow">
        <input
          ref={inputRef}
          type="text"
          placeholder="Search ai-apps, blogs, products..."
          value={query}
          onChange={handleInputChange}
          onFocus={() => {
              // Dropdown tabhi kholen jab query valid ho aur results hon ya loading ho
              if(query.trim().length >= 2) {
                setIsDropdownOpen(true);
                // Agar results pehle se nahi hain aur query valid hai, toh search trigger karein
                if (results.length === 0 && !isLoading) {
                    debouncedUI(query);
                }
              }
          }}
          // Clear button ke liye padding right add karein agar query hai
          className={`text-white bg-transparent w-full focus:outline-none border-2 border-indigo-600 px-4 py-2 rounded-l ${query.trim() && !isLoading ? 'pr-10' : 'pr-4'}`}
          aria-autocomplete="list"
          aria-expanded={isDropdownOpen}
          aria-controls="search-results-dropdown"
        />
        {/* Clear (X) button - sirf tab dikhega jab query ho aur loading na ho rahi ho */}
        {query.trim() && !isLoading && (
          <button
            type="button" // Form submit hone se rokne ke liye
            onClick={handleClearQuery}
            className="absolute inset-y-0 right-0 flex items-center pr-3 text-indigo-400 hover:text-indigo-300 focus:outline-none z-10"
            aria-label="Clear search query"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth="3" // Thoda mota X
              stroke="currentColor"
              className="w-5 h-5"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        )}
      </div>

      {/* Search Button - Ab yahan loader nahi hai */}
      <button
        type="submit"
        className="bg-indigo-600 text-white px-4 py-2 rounded-r hover:bg-indigo-700 transition-colors flex items-center justify-center"
        style={{ minWidth: '80px' }}
        disabled={isLoading} // Submit button abhi bhi loading ke time disable rahega
      >
        Search
      </button>

      {/* Dropdown Results (Pehle jaisa hi, type badge updated) */}
      {isDropdownOpen && query.trim().length >=2 && (
        <div
          id="search-results-dropdown"
          ref={dropdownRef}
          className="absolute top-full left-0 right-0 bg-gray-900 dark:bg-gray-900 border border-indigo-600 dark:border-gray-700 rounded-lg shadow-xl z-50 mt-1"
        >
          <div className="max-h-[calc(70vh-60px)] overflow-y-auto no-scrollbar">
            {isLoading ? (
              <div className="p-4 text-center text-gray-400 dark:text-gray-300 text-lg">Searching...</div>
            ) : results.length > 0 ? (
              results.map((item) => (
                <a
                  key={`${item.type}-${item.id}-${item.slug}`}
                  href={item.url}
                  className="group block p-3 hover:bg-slate-800 dark:hover:bg-gray-800 cursor-pointer border-b-[0.5px] border-indigo-700 dark:border-gray-800 last:border-b-0 first:rounded-t-lg last:rounded-b-lg transition-colors duration-150"
                  onClick={() => {
                        // --- INTERACTION ANALYTICS: CLICK ---
                        // User requested: Log the CLICKED ITEM TITLE, not the detailed query.
                        // Navigation Intent > Search Query.
                        console.log("Analytics: Click Action Logged for Item:", item.title);
                        globalSearch(item.title, true).catch(e => console.error("Click log failed", e));
                        
                        // Mark the original input query as "Resolved" so we don't log "Zero Results" or "Dwell" later.
                        loggedQueryRef.current = query;
                        
                        setIsDropdownOpen(false);
                  }}
                >
                  <div className="flex items-center gap-3">
                    {item.image ? ( <Image src={item.image} alt={item.title || 'Result image'} width={48} height={48} className="w-12 h-12 object-cover rounded-md border border-gray-700 flex-shrink-0" onError={(e) => (e.currentTarget.style.display = 'none')} loading="lazy" /> ) : ( <div className="w-12 h-12 bg-gray-700 dark:bg-gray-600 rounded-md flex items-center justify-center text-gray-400 flex-shrink-0"><svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg></div> )}
                    <div className="flex-1 min-w-0">
                      <h3 className="text-base font-semibold text-white dark:text-gray-100 truncate group-hover:text-indigo-500 dark:group-hover:text-indigo-400 transition-colors">
                        {item.title}
                      </h3>
                      {item.description && ( <p className="text-xs text-gray-400 dark:text-gray-400 mt-1 line-clamp-2">{item.description}</p> )}
                    </div>
                    <div className="flex items-center gap-2 ml-auto flex-shrink-0">
                      {item.uiDisplayType && (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-indigo-100 text-indigo-800 dark:bg-indigo-900/50 dark:text-indigo-300 capitalize">
                          {item.uiDisplayType}
                        </span>
                      )}
                      <svg className="w-4 h-4 text-gray-500 group-hover:text-indigo-500 dark:group-hover:text-indigo-400 transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
                    </div>
                  </div>
                </a>
              ))
            ) : query.trim() && !isLoading ? (
              <div className="p-4 text-center text-gray-500 dark:text-gray-300 text-lg">
                No results found for &quot;{query}&quot;
              </div>
            ) : null }
          </div>
        </div>
      )}
    </form>
  );
};

export default Autocomplete;