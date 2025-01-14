"use client";
import React, { useEffect, useRef, useState } from "react";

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
  const hasMore = items.length < totalItems;
  const loaderRef = useRef<HTMLDivElement | null>(null);

  // Scroll detection logic
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => entry.isIntersecting && hasMore && !loading && loadMore(),
      { rootMargin: "200px" }
    );
    const loader = loaderRef.current;
    if (loader) observer.observe(loader);
    return () => loader && observer.unobserve(loader);
  }, [loaderRef, hasMore, loading]);

  const loadMore = async () => {
    setLoading(true);
    const { items: newItems } = await fetchData(page + 1);
    setItems((prev) => [...prev, ...newItems]);
    setPage((prev) => prev + 1);
    setLoading(false);
  };

  return (
    <div>
      <div className="grid gap-4">
        {items.map((item, index) => (
          <React.Fragment key={index}>{renderItem(item)}</React.Fragment>
        ))}
      </div>
      <div ref={loaderRef} className="text-center mt-5">
        {loading && (
          <div className="flex justify-center items-center">
            <div className="w-8 h-8 border-4 border-blue-400 border-t-transparent rounded-full animate-spin"></div>
          </div>
        )}
      </div>
    </div>
  );
};

export default InfiniteScrollList;
