"use client";
import { globalSearch } from "@/app/utils/search";
import React, { useState, useEffect, useRef, useCallback } from "react";
import { toast } from "sonner";

const Autocomplete = () => {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  // Debounce search to avoid spamming API
  const debouncedSearch = useCallback(
    debounce(async (q: string) => {
      if (!q.trim()) {
        setResults([]);
        return;
      }
      setIsLoading(true);
      try {
        const data = await globalSearch(q);
        setResults(data);
      } catch (err) {
        toast.error("Search failed");
      } finally {
        setIsLoading(false);
      }
    }, 300),
    []
  );

  useEffect(() => {
    debouncedSearch(query);
  }, [query]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    if (results.length > 0) {
      window.location.href = results[0].url; // Redirect to first result
    } else {
      toast.error("No results found");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="relative w-full flex">
      <input
        ref={inputRef}
        type="text"
        placeholder="Search blogs, bounties, products..."
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        className="text-white bg-transparent w-full focus:outline-none border-2 border-indigo-600 px-4 py-2 rounded-l"
      />
      <button
        type="submit"
        className="bg-indigo-600 text-white px-4 py-2 rounded-r"
      >
        Search
      </button>

      {/* Dropdown Results */}
    {query && (
  <div className="absolute top-full left-0 right-0 bg-gray-900 dark:bg-gray-900 border border-indigo-600 dark:border-gray-700 rounded-lg shadow-xl z-50 mt-1">
    <div className="max-h-[70vh] overflow-y-auto no-scrollbar"> {/* Scrollable container */}
      {isLoading ? (
        <div className="p-4 text-center text-gray-600 dark:text-gray-300 text-lg">Searching...</div>
      ) : results.length > 0 ? (
        results.map((item) => (
          <div
            key={`${item.type}-${item.id}`}
            className="group relative p-4 hover:bg-slate-300 dark:hover:bg-gray-800 cursor-pointer border-b-[0.5px] border-indigo-600 dark:border-gray-800 last:border-b-0 transition-colors duration-200"
             onClick={(e) => {
      e.preventDefault();
      window.open(item.url, '_blank', 'noopener,noreferrer');
    }}
    onKeyDown={(e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        window.open(item.url, '_blank', 'noopener,noreferrer');
      }
    }}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1 min-w-0">
                <h3 className="text-base font-semibold text-white dark:text-gray-100 truncate group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                  {item.title}
                </h3>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 line-clamp-2">
                  {item.description || `View ${item.type}`}
                </p>
              </div>
              
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-indigo-50 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-300 capitalize">
                  {item.type}
                </span>
                <svg 
                  className="w-5 h-5 text-gray-400 group-hover:text-indigo-500 dark:group-hover:text-indigo-400" 
                  fill="none" 
                  viewBox="0 0 24 24" 
                  stroke="currentColor"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </div>
            </div>
            
            {item.image && (
              <div className="mt-3 w-full h-40 bg-gray-100 dark:bg-gray-700 rounded-lg overflow-hidden border border-gray-200 dark:border-gray-700">
                <img 
                  src={item.image} 
                  alt={item.title}
                  className="w-full h-full object-cover"
                />
              </div>
            )}
          </div>
        ))
      ) : (
        <div className="p-4 text-center text-gray-600 dark:text-gray-300 text-lg">
          No results found for "{query}"
        </div>
      )}
    </div>
  </div>
)}
    </form>
  );
};

// Simple debounce function
function debounce<T extends (...args: any[]) => any>(fn: T, delay: number) {
  let timeout: NodeJS.Timeout;
  return (...args: Parameters<T>) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => fn(...args), delay);
  };
}

export default Autocomplete;