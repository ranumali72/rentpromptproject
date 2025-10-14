"use client";
import { Each } from "@/components/each";
import React, { useCallback, useEffect, useRef, useState } from "react";

interface InfiniteScrollListProps<T> {
  fetchData: (page: number) => Promise<{ items: T[]; total: number }>;
  renderItem: (item: T) => React.ReactNode;
  initialItems: T[];
  totalItems: number;
  limit?: number;
}

const InfiniteScrollList = <T,>({
  fetchData,
  renderItem,
  initialItems,
  totalItems,
  limit = 10,
}: InfiniteScrollListProps<T>) => {
  const [items, setItems] = useState<T[]>(initialItems);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(initialItems.length < totalItems);
  const loaderRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setItems(initialItems);
    setHasMore(initialItems.length < totalItems);
    setPage(1);
  }, [initialItems, totalItems]);
  // ✅ useCallback to prevent recreation of loadMore
  const loadMore = useCallback(async () => {
    if (loading || !hasMore) return;

    setLoading(true);
    try {
      const nextPage = page + 1;
      const { items: newItems, total } = await fetchData(nextPage);

      setItems((prev) => {
        const updated = [...prev, ...newItems];
        setHasMore(updated.length < total);
        return updated;
      });

      setPage(nextPage);
    } finally {
      setLoading(false);
    }
  }, [page, hasMore, loading, fetchData]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const target = entries[0];
        if (target.isIntersecting && !loading && hasMore) {
          loadMore();
        }
      },
      { rootMargin: "200px" }
    );

    const loader = loaderRef.current;
    if (loader) observer.observe(loader);

    return () => {
      if (loader) observer.unobserve(loader);
    };
  }, [loadMore, hasMore, loading]);

  return (
    <div className="min-h-[400px] overflow-hidden mb-4">
      <div className="grid gap-4">
        <Each
          of={items}
          render={(item, index) => (
            <React.Fragment key={index}>{renderItem(item)}</React.Fragment>
          )}
        />
      </div>

      {/* Loader */}
      {hasMore && (
        <div ref={loaderRef} className="text-center my-5">
          {loading && (
            <span className="flex items-center justify-center">
              <svg
                aria-hidden="true"
                className="w-8 h-8 text-gray-200 animate-spin dark:text-gray-600 fill-blue-600"
                viewBox="0 0 100 101"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M100 50.5908C100 78.2051 77.6142 100.591 50 100.591C22.3858 100.591 0 78.2051 0 50.5908C0 22.9766 22.3858 0.59082 50 0.59082C77.6142 0.59082 100 22.9766 100 50.5908Z"
                  fill="currentColor"
                />
                <path
                  d="M93.9676 39.0409C96.393 38.4038 97.8624 35.9116 97.0079 33.5539C95.2932 28.8227 92.871 24.3692 89.8167 20.348C85.8452 15.1192 80.8826 10.7238 75.2124 7.41289C69.5422 4.10194 63.2754 1.94025 56.7698 1.05124C51.7666 0.367541 46.6976 0.446843 41.7345 1.27873C39.2613 1.69328 37.813 4.19778 38.4501 6.62326C39.0873 9.04874 41.5694 10.4717 44.0505 10.1071Z"
                  fill="currentFill"
                />
              </svg>
            </span>
          )}
        </div>
      )}
    </div>
  );
};

export default InfiniteScrollList;
