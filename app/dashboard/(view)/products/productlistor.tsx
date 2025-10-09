"use client";
import { useInfiniteScroll } from "@/app/hooks/useInfiniteScroll";
import { Product } from "@/types";
import { useCallback, useState } from "react";
import { ProductCard } from "./productcardkd";
import { Loader2 } from "lucide-react";
import { SpaceModal } from "@/components/SpaceModal";
import { useRouter } from "next/navigation";

interface ProductsListProps {
  userId: string;
  limit?: number;
  initialProducts?: Product[];
  totalDocs?: number;
}

export default function ProductsList({
  userId,
  limit = 10,
  initialProducts = [],
  totalDocs = 0,
}: ProductsListProps) {
  const [adminReview, setAdminReview] = useState<string | null>(null);
  const router = useRouter();

  const fetchProducts = useCallback(
    async (pageNumber: number) => {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/products/my-products/${userId}?limit=${limit}&page=${pageNumber}`,
        { method: "GET", credentials: "include" }
      );

      if (!res.ok) {
        const errorText = await res.text();
        throw new Error(
          `HTTP error! status: ${res.status}, details: ${errorText}`
        );
      }

      const data = await res.json();
      return {
        data: data.docs as Product[],
        pagination: {
          currentPage: data.page,
          totalDocs: data.totalDocs,
          totalPages: data.totalPages,
          limit: data.limit,
        },
      };
    },
    [userId, limit]
  );

  const {
    items: products,
    setItems: setProducts,
    loading,
    hasMore,
    observerRef,
  } = useInfiniteScroll<Product>({
    fetchFn: fetchProducts,
    initialPage: 1,
    initialItems: initialProducts, // pass SSR products
  });

  const handleBellClick = useCallback((e: React.MouseEvent, review: string) => {
    e.stopPropagation();
    setAdminReview(review);
  }, []);

  const closeModal = useCallback(() => {
    setAdminReview(null);
  }, []);

  const handleArrowClick = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
  }, []);

  const handleProductClick = useCallback(
    (slug: string) => {
      router.push(`/product/${slug}`);
    },
    [router]
  );

  
  const handleDeleteSuccess = useCallback(
    (deletedId: string) => {
      setProducts((prev) => prev.filter((p) => p.id !== deletedId));
    },
    [setProducts]
  );
  return (
    <>
      <div className="space-y-6">
        {products.map((product) => (
          <ProductCard
            key={product.id}
            product={product}
            onBellClick={handleBellClick}
            onArrowClick={handleArrowClick}
            onProductClick={handleProductClick}
               onDeleteSuccess={handleDeleteSuccess}
          />
        ))}

        <div ref={observerRef} className="w-full h-1" />

        {loading && (
          <div className="flex items-center justify-center pb-2">
            <Loader2 className="h-8 w-8 animate-spin text-gray-600" />
          </div>
        )}
        {!hasMore && products.length > 0 && (
          <p className="text-center text-sm text-muted-foreground mb-[12px] pb-3">
            No more products
          </p>
        )}
      </div>

      <SpaceModal
        title="Admin Review"
        description="This product is not approved by admin..."
        isOpen={!!adminReview}
        onClose={closeModal}
      >
        {adminReview}
      </SpaceModal>
    </>
  );
}
