"use client";
import { Each } from "@/components/each";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { Loader2 } from "lucide-react";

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
            <div className="flex items-center justify-center">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default InfiniteScrollList;
