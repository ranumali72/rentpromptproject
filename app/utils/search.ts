// file name - search.ts

export interface SearchResult {
  id: string;
  title: string;
  slug: string;
  type: string;
  url: string;
  image?: string; // Optional: Image URL for the search result
  description?: string; // Optional: Description for the search result
  specificType?: string;
}

export const globalSearch = async (query: string): Promise<SearchResult[]> => {
  try {
    const res = await fetch(`/api/search?q=${encodeURIComponent(query)}`);
    if (!res.ok) {
      // It's good practice to try and parse the error message from the server if available
      let errorMsg = 'Search failed';
      try {
        const errorResult = await res.json();
        errorMsg = errorResult.error || errorMsg;
      } catch (e) {
        // Ignore if error response is not JSON
      }
      throw new Error(errorMsg);
    }
    const { results } = await res.json();
    return results || [];
  } catch (err) {
    console.error('Search error:', err);
    // Re-throw the error or handle it in a way that the UI can show a specific message
    // For now, returning empty array and relying on toast in Autocomplete
    return [];
  }
};