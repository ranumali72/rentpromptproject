import { useState, useEffect, useRef, useCallback } from "react";

interface Pagination {
  totalDocs: number;
  totalPages: number;
  currentPage: number;
  limit: number;
}

interface UseInfiniteScrollProps<T> {
  fetchFn: (page: number) => Promise<{ data: T[]; pagination: Pagination }>;
  initialPage?: number;
  initialItems?: T[];
}

export function useInfiniteScroll<T>({
  fetchFn,
  initialPage = 1,
  initialItems = [],
}: UseInfiniteScrollProps<T>) {
  const [items, setItems] = useState<T[]>(initialItems);
  const [page, setPage] = useState(initialPage);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(false);
  const observerRef = useRef<HTMLDivElement | null>(null);
  const fetchedPagesRef = useRef<Set<number>>(new Set());

  const loadItems = useCallback(
    async (pageNumber: number) => {
      if (loading || fetchedPagesRef.current.has(pageNumber) || !hasMore) return;

      fetchedPagesRef.current.add(pageNumber); // ✅ Mark page before fetch
      setLoading(true);

      try {
        const { data, pagination } = await fetchFn(pageNumber);

        if (!data || data.length === 0) {
          setHasMore(false);
          return;
        }

        setItems((prev) => [...prev, ...data]);

        if (pagination.currentPage >= pagination.totalPages) {
          setHasMore(false);
        }
      } catch (err) {
        console.error("Infinite scroll fetch error:", err);
      } finally {
        setLoading(false);
      }
    },
    [fetchFn, hasMore, loading]
  );

  // Initial fetch
  useEffect(() => {
    loadItems(initialPage);
  }, [initialPage, loadItems]);

  // Intersection observer
  useEffect(() => {
    if (!observerRef.current || !hasMore) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && !loading) {
          const nextPage = page + 1;
          if (!fetchedPagesRef.current.has(nextPage)) {
            setPage(nextPage);
          }
        }
      },
      { threshold: 1.0 }
    );

    observerRef.current && observer.observe(observerRef.current);

    return () => observer.disconnect();
  }, [hasMore, loading, page]);

  // Fetch new page whenever page changes
  useEffect(() => {
    if (page > initialPage) {
      loadItems(page);
    }
  }, [page, initialPage, loadItems]);

  return { items, setItems, loading, hasMore, observerRef };
}
