// file name - search.ts

export interface SearchResult {
  id: string;
  title: string;
  slug: string;
  type: string; // URL path aur general category ke liye (e.g., 'generate', 'ai-apps')
  url: string;
  image?: string;
  description?: string;
  specificType?: string; // Model ka actual type (e.g., 'text', 'image') - raw data
  uiDisplayType?: string; // UI mein suggestions mein dikhane wala type label
  _score?: number; // Relevance score (internal use, added by route.ts)
  _collection?: string; // Raw collection name (internal use)
  // Rich metadata for workflow-style display
  price?: number;
  salesCount?: number;
  coinsPerRun?: number;
  usesCount?: number;
  // Dynamic UI properties for concepts and guides
  icon?: string;
  requiresLogin?: boolean;
  actionLink?: { label: string; href: string; };
  actionLinks?: { label: string; href: string; }[];
  steps?: { stepText: string; }[];
}

// Re-export SearchIntent for convenience
export type { SearchIntent } from './searchIntent';

// globalSearch function
export const globalSearch = async (query: string, log: boolean = false, page: number = 1, limit: number = 15, isAgent: boolean = false): Promise<{ results: SearchResult[], hasNextPage: boolean }> => {
  try {
    const res = await fetch(`/api/search?q=${encodeURIComponent(query)}&log=${log}&page=${page}&limit=${limit}${isAgent ? '&isAgent=true' : ''}`);
    if (!res.ok) {
      let errorMsg = 'Search failed';
      try {
        const errorResult = await res.json();
        errorMsg = errorResult.error || errorMsg;
      } catch (e) { /* Ignore */ }
      throw new Error(errorMsg);
    }
    const data = await res.json();
    return {
      results: data.results || [],
      hasNextPage: data.hasNextPage || false
    };
  } catch (err) {
    console.error('Search error in globalSearch:', err);
    return { results: [], hasNextPage: false };
  }
};
