interface SearchResult {
  id: string;
  title: string;
  slug: string;
  type: string;
  url: string;
}

export const globalSearch = async (query: string): Promise<SearchResult[]> => {
  try {
    const res = await fetch(`/api/search?q=${encodeURIComponent(query)}`);
    if (!res.ok) throw new Error('Search failed');
    const { results } = await res.json();
    return results || [];
  } catch (err) {
    console.error('Search error:', err);
    return [];
  }
};