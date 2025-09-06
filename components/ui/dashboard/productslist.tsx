"use client";
import { useCallback, useState, useMemo, memo } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { BellRing, Pencil } from "lucide-react";
import { DotsHorizontalIcon } from "@heroicons/react/outline";

import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import ActionBtn from "./actionbtn";
import CreateNew from "./createnew";
import InfiniteScrollList from "./InfiniteScrollList";
import { SpaceModal } from "@/components/SpaceModal";
import ImageSlider from "@/components/ImageSlider";
import { capitalizeFirstLetter } from "@/lib/capitalizeFirstLetter";
import { getStatusColorClass } from "@/lib/utils";

// Types for better performance and type safety
interface Product {
  id: string;
  slug: string;
  name?: string;
  description?: string;
  price: number;
  category?: string;
  product_type?: string;
  approvedForSale?: string;
  adminReview?: string;
  createdAt: string;
  images?: Array<{ image?: { url: string } }>;
}

interface ProductsListProps {
  initialProducts?: Product[];
  totalDocs?: number;
  userId: string;
  title?: string;
  token?: any;
  limit: number;
}

// Memoized ProductCard component to prevent unnecessary re-renders
const ProductCard = memo(
  ({
    product,
    onBellClick,
    onArrowClick,
    onProductClick,
  }: {
    product: Product;
    onBellClick: (e: React.MouseEvent, review: string) => void;
    onArrowClick: (e: React.MouseEvent) => void;
    onProductClick: (slug: string) => void;
  }) => {
    // Memoize computed values
    const formattedDate = useMemo(() => {
      return new Date(product.createdAt).toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      });
    }, [product.createdAt]);

    const imageUrls = useMemo(() => {
      return (
        product.images?.map((img) => img?.image?.url).filter(Boolean) || []
      );
    }, [product.images]);

    const truncatedName = useMemo(() => {
      return product.name
        ? `${product.name.substring(0, 45)}...`
        : "No name Available";
    }, [product.name]);

    const truncatedDescription = useMemo(() => {
      return product.description
        ? `${product.description.substring(0, 250)}...`
        : "No description Available";
    }, [product.description]);

    const statusColorClass = useMemo(() => {
      return getStatusColorClass(product.approvedForSale, "approvedForSale");
    }, [product.approvedForSale]);

    const handleClick = useCallback(
      (e: React.MouseEvent) => {
        const target = e.target as HTMLElement;
        if (!target.closest(".prevent-navigation")) {
          onProductClick(product.slug);
        }
      },
      [product.slug, onProductClick]
    );

    const handleBellClickLocal = useCallback(
      (e: React.MouseEvent) => {
        if (product.adminReview) {
          onBellClick(e, product.adminReview);
        }
      },
      [product.adminReview, onBellClick]
    );

    return (
      <article
        className="md:flex items-center bg-dash-foreground rounded-lg shadow-lg overflow-hidden md:h-60 md:mx-6 cursor-pointer"
        onClick={handleClick}
      >
        {/* Left Image Section */}
        <div className="md:w-1/4">
          <ImageSlider urls={imageUrls} onArrowClick={onArrowClick} />
        </div>

        {/* Right Content Section */}
        <div className="md:w-3/4 p-5 text-white">
          <div className="flex justify-between items-center text-xs text-gray-400 mb-1">
            <span>{formattedDate}</span>

            <div className="flex gap-2 items-center">
              {/* Dropdown Actions */}
              <div className="relative group">
                <button
                  className="p-2 text-white hover:bg-indigo-800 rounded-full focus:outline-none"
                  onClick={(e) => e.stopPropagation()}
                >
                  <DotsHorizontalIcon className="h-5 w-5 text-gray-400" />
                </button>
                <div className="hidden group-focus-within:block absolute right-0 mt-2 w-32 bg-indigo-800 rounded-lg shadow-lg z-20">
                  <Link
                    prefetch
                    href={`/dashboard/create/product?Id=${product.id}`}
                    className="flex items-center text-white p-2 hover:bg-indigo-700 rounded-t-lg"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <Pencil className="text-gray-400 h-4 w-4 mr-2" />
                    Edit
                  </Link>

                  <div className="flex items-center text-white space-x-2 hover:bg-indigo-700 rounded-b-lg">
                    {/* <Trash className="text-gray-400 h-4" />  */}
                    <ActionBtn
                      slug={product.id}
                      collectionName="products"
                      pageName="product"
                      className="flex gap-2 items-center .prevent-navigation w-full p-2"
                      onClick={(e) => e.stopPropagation()}
                    />
                  </div>
                </div>
              </div>
              {/* Admin Review Notification */}
              {product.adminReview && (
                <button
                  className="cursor-pointer hover:bg-indigo-800 rounded-full p-2"
                  onClick={handleBellClickLocal}
                  aria-label="View admin review"
                >
                  <BellRing size={18} />
                </button>
              )}
            </div>
          </div>

        {/* Name & Description */}
        <h2 className="text-lg font-semibold mb-2 break-words capitalize">
          {truncatedName}
        </h2>
        <p className="text-sm text-gray-300 mb-4 break-words whitespace-pre-wrap">
          {truncatedDescription}
        </p>

          {/* Category, Price & Status */}
          <div className="flex justify-between items-center gap-4 text-base font-medium text-gray-400">
            <div className="flex items-center gap-3">
              <Badge className="bg-indigo-300 flex items-center gap-1 py-0.5 px-2 rounded-lg">
                <Image
                  src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
                  alt="Coin"
                  width={20}
                  height={20}
                  loading="lazy"
                />
                <span className="text-gray-800 font-bold">{product.price}</span>
              </Badge>

              {product.category && (
                <Badge className="bg-indigo-300 text-gray-800 text-sm font-medium py-1 px-2 rounded-lg">
                  {capitalizeFirstLetter(product.category)}
                </Badge>
              )}
              {product.product_type && (
                <Badge className="bg-purple-500 text-white text-sm font-medium py-1 px-2 rounded-lg">
                  {capitalizeFirstLetter(product.product_type)}
                </Badge>
              )}
            </div>

            <Badge
              className={`${statusColorClass} text-gray-200 px-3 py-1 rounded-md`}
            >
              {product.approvedForSale
                ? capitalizeFirstLetter(product.approvedForSale)
                : "Unknown Status"}
            </Badge>
          </div>
        </div>
      </article>
    );
  }
);

ProductCard.displayName = "ProductCard";

const ProductsList = ({
  initialProducts = [],
  totalDocs = 0,
  userId,
  title,
  token,
  limit,
}: ProductsListProps) => {
  const [adminReview, setAdminReview] = useState<string | null>(null);
  const router = useRouter();

  // Memoize the fetch function to prevent unnecessary re-creations
  const fetchProducts = useCallback(
    async (page: number) => {
      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/products/my-products?limit=${limit}&page=${page}`,
          {
            headers: {
              Authorization: `JWT ${token}`,
            },
            credentials: "include",
          }
        );

        if (!res.ok) {
          throw new Error("Failed to fetch products");
        }

        const data = await res.json();
        return { items: data.docs, total: data.totalDocs };
      } catch (error) {
        console.error("Error fetching products:", error);
        toast.error("Failed to load products");
        return { items: [], total: 0 };
      }
    },
    [userId]
  );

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

  // Optimized render function with memoization
  const renderProduct = useCallback(
    (product: Product) => (
      <ProductCard
        key={product.id}
        product={product}
        onBellClick={handleBellClick}
        onArrowClick={handleArrowClick}
        onProductClick={handleProductClick}
      />
    ),
    [handleBellClick, handleArrowClick, handleProductClick]
  );

  // Memoize the empty state component
  const emptyState = useMemo(
    () => (
      <CreateNew
        messg="No products available. Create your first products!"
        link="create/product"
        moduleName="Products"
      />
    ),
    []
  );

  return (
    <div className="relative overflow-x-hidden px-4 md:px-0">
      {initialProducts.length === 0 ? (
        emptyState
      ) : (
        <InfiniteScrollList
          fetchData={fetchProducts}
          renderItem={renderProduct}
          initialItems={initialProducts}
          totalItems={totalDocs}
        />
      )}

      <SpaceModal
        title="Admin Review"
        description="This product is not approved by admin..."
        isOpen={!!adminReview}
        onClose={closeModal}
      >
        {adminReview}
      </SpaceModal>
    </div>
  );
};

export default memo(ProductsList);
