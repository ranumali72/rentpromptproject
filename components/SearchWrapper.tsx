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
        <div className="absolute top-full left-0 right-0 bg-[#211D61] border border-indigo-600 rounded-b-md z-50 max-h-80 overflow-y-auto no-scrollbar">
          {isLoading ? (
            <div className="p-3 text-center">Searching...</div>
          ) : results.length > 0 ? (
            results.map((item) => (
              <div
                key={`${item.type}-${item.id}`}
                className="p-3 hover:bg-indigo-700 cursor-pointer flex justify-between"
                onClick={() => (window.location.href = item.url)}
              >
                <span>{item.title}</span>
                <span className="text-xs bg-indigo-900 px-2 py-1 rounded capitalize">
                  {item.type}
                </span>
              </div>
            ))
          ) : (
            <div className="p-3 text-center">No results found</div>
          )}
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