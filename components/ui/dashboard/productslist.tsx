"use client";
import { useCallback, useState, useMemo, memo } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { BellRing, Pencil } from "lucide-react";
import { DotsVerticalIcon } from "@heroicons/react/outline";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
// import ActionBtn from "./actionbtn";
// import CreateNew from "./createnew";
// import ImageSlider from "@/components/ImageSlider";
import dynamic from "next/dynamic";
import { capitalizeFirstLetter } from "@/lib/capitalizeFirstLetter";
import { getStatusColorClass } from "@/lib/utils";
import { ListRowsSkeleton } from "@/components/ui/dashboard/skeletons";

// Chunk fallbacks below intentionally mirror the REAL layout of each piece. They used to
// be bare `animate-pulse rounded` boxes with no background and no shape, which rendered as
// formless grey slabs AFTER the route skeleton had already shown — so navigating here
// looked like "a generic loader, then the real one". Matching the shapes makes the handoff
// from the route's loading.tsx to these chunks invisible.
const ImageSlider = dynamic(() => import("@/components/ImageSlider"), {
  ssr: false,
});
// const SpaceModal = dynamic(() => import("@/components/SpaceModal"), { ssr: false });
const ActionBtn = dynamic(() => import("./actionbtn"), {
  loading: () => <div className="h-8 w-16 animate-pulse rounded-md bg-muted-foreground/20" />,
  ssr: false,
});

const CreateNew = dynamic(() => import("./createnew"), {
  loading: () => (
    <div className="h-32 w-full animate-pulse rounded-xl border border-[hsl(var(--border))] bg-[hsl(var(--card))]" />
  ),
  ssr: false,
});

const InfiniteScrollList = dynamic(() => import("./InfiniteScrollList"), {
  loading: () => <ListRowsSkeleton rows={4} />,
  ssr: false,
});

const SpaceModal = dynamic(
  () =>
    import("@/components/SpaceModal").then((mod) => ({
      default: mod.SpaceModal,
    })),
  {
    // A modal reserves no space until it opens — the old 80px block pushed content down.
    loading: () => null,
    ssr: false,
  },
);

// Types for better performance and type safety
interface Product {
  id: string;
  slug: string;
  name?: string;
  description?: string;
  price: number;
  discountedPrice?: number;
  category?: string;
  // product_type?: string;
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
    onDeleteSuccess,
  }: {
    product: Product;
    onBellClick: (e: React.MouseEvent, review: string, status?: string) => void;
    onArrowClick: (e: React.MouseEvent) => void;
    onProductClick: (slug: string) => void;
    onDeleteSuccess?: (id: string) => void;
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
      if (!product.name) return "No name Available";
      return product.name.length > 45
        ? `${product.name.substring(0, 45)}...`
        : product.name;
    }, [product.name]);

    const truncatedDescription = useMemo(() => {
      if (!product.description) return "No description Available";
      const cleanDesc = product.description
        .replace(/<[^>]*>?/gm, "")
        .replace(/&nbsp;/g, " ")
        .replace(/\u00A0/g, " ")
        .replace(/&amp;nbsp;/g, " ");
      return cleanDesc.length > 250
        ? `${cleanDesc.substring(0, 250)}...`
        : cleanDesc;
    }, [product.description]);

    const statusColorClass = useMemo(() => {
      return getStatusColorClass(product.approvedForSale, "approvedForSale");
    }, [product.approvedForSale]);

    // Show discounted price (with original struck through) when a valid discount exists
    const hasDiscount = useMemo(() => {
      return (
        typeof product.discountedPrice === "number" &&
        product.discountedPrice >= 0 &&
        product.discountedPrice < (product.price ?? 0)
      );
    }, [product.discountedPrice, product.price]);

    const handleClick = useCallback(
      (e: React.MouseEvent) => {
        const target = e.target as HTMLElement;
        if (!target.closest(".prevent-navigation")) {
          onProductClick(product.slug);
        }
      },
      [product.slug, onProductClick],
    );

    const handleBellClickLocal = useCallback(
      (e: React.MouseEvent) => {
        if (product.adminReview) {
          onBellClick(e, product.adminReview, product.approvedForSale);
        }
      },
      [product.adminReview, product.approvedForSale, onBellClick],
    );

    return (
      <article
        className="flex flex-col md:flex-row items-stretch bg-card border-2 border-[#2f2c45] rounded-lg shadow-md overflow-hidden md:h-60 cursor-pointer w-full"
        onClick={handleClick}
      >
        {/* Left Image Section */}
        <div className="w-full md:w-1/4 h-48 md:h-auto flex-shrink-0 rounded-xl md:rounded-r-none overflow-hidden">
          <ImageSlider
            urls={imageUrls}
            onArrowClick={onArrowClick}
            rounded={false}
          />
        </div>

        {/* Right Content Section */}
        <div className="md:w-3/4 p-0 p-2 sm:p-5 text-card-foreground flex flex-col justify-between">
          <div className="flex justify-between items-center text-xs text-muted-foreground mb-1">
            <span>{formattedDate}</span>

            <div className="flex gap-1 items-center">
              {/* Vertical-dots menu: Edit, AI Review, Delete. */}
              <div className="relative group prevent-navigation">
                <button
                  type="button"
                  className="p-2 text-muted-foreground hover:bg-accent/40 rounded-full focus:outline-none"
                  onClick={(e) => e.stopPropagation()}
                  aria-label="Product actions"
                >
                  <DotsVerticalIcon className="h-5 w-5" />
                </button>
                <div className="hidden group-focus-within:block absolute right-0 mt-2 w-40 bg-popover text-popover-foreground rounded-lg shadow-lg z-20 border border-border">
                  <Link
                    prefetch
                    href={`/dashboard/create/product?Id=${product.id}`}
                    className="flex items-center p-2 hover:bg-accent/30 rounded-t-lg"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <Pencil className="h-4 w-4 mr-2" />
                    Edit
                  </Link>
                  {product.adminReview && (
                    <button
                      type="button"
                      className="flex w-full items-center p-2 hover:bg-accent/30"
                      onClick={handleBellClickLocal}
                    >
                      <BellRing className="h-4 w-4 mr-2" />
                      AI Review
                    </button>
                  )}
                  {product.approvedForSale !== "approved" && (
                    <div className="flex items-center hover:bg-accent/30 rounded-b-lg">
                      <ActionBtn
                        slug={product.id}
                        collectionName="products"
                        pageName="product"
                        className="flex items-center gap-2 p-2 prevent-navigation w-full"
                        onClick={(e) => e.stopPropagation()}
                        onDeleteSuccess={() => onDeleteSuccess(product.id)}
                      />
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Name & Description */}
          <h2 className="text-lg font-semibold mb-2 break-words capitalize leading-snug text-ellipsis overflow-hidden">
            {truncatedName}
          </h2>
          <p className="text-sm text-muted-foreground mb-4 break-words whitespace-pre-wrap leading-relaxed text-ellipsis overflow-hidden">
            {truncatedDescription}
          </p>

          {/* Category, Price & Status */}
          <div className="flex justify-between items-center gap-4 text-base font-medium text-muted-foreground">
            <div className="flex items-center gap-3">
              <Badge variant="secondary" className="text-lg hover:bg-secondary flex items-center gap-1 py-0.5 px-2 rounded-lg">
                <Image
                  src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
                  alt="Coin"
                  width={20}
                  height={20}
                  loading="lazy"
                />
                {hasDiscount ? (
                  <span className="flex items-center gap-1.5">
                    <span className="font-bold">{product.discountedPrice}</span>
                    <span className="line-through text-muted-foreground text-sm font-medium opacity-80">
                      {product.price}
                    </span>
                  </span>
                ) : (
                  <span className="font-bold">{product.price}</span>
                )}
              </Badge>

              {product.category && (
                <Badge variant="secondary" className="hover:bg-secondary text-sm font-medium py-1 px-2 rounded-lg">
                  {capitalizeFirstLetter(product.category)}
                </Badge>
              )}
              {/* {product.product_type && (
                <Badge className="bg-primary text-primary-foreground text-sm font-medium py-1 px-2 rounded-lg">
                  {capitalizeFirstLetter(product.product_type)}
                </Badge>
              )} */}
            </div>

            <Badge className={`${statusColorClass} px-3 py-1 rounded-md`}>
              {product.approvedForSale
                ? capitalizeFirstLetter(product.approvedForSale)
                : "Unknown Status"}
            </Badge>
          </div>
        </div>
      </article>
    );
  },
);

ProductCard.displayName = "ProductCard";

const ProductsList = ({
  initialProducts = [],
  totalDocs = 0,
  userId,
  limit = 10,
}: ProductsListProps) => {
  const [adminReview, setAdminReview] = useState<{
    review: string;
    status?: string;
  } | null>(null);
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [total, setTotal] = useState(totalDocs);
  const [disableFetch, setDisableFetch] = useState(false);
  const router = useRouter();

  // Memoize the fetch function to prevent unnecessary re-creations
  const fetchProducts = useCallback(
    async (page: number) => {
      if (disableFetch) return { items: [], total };
      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/products/my-products/${userId}?limit=${limit}&page=${page}`,
          {
            method: "GET",
            credentials: "include",
          },
        );

        if (!res.ok) {
          console.error(`Server error: ${res.status} ${res.statusText}`);
          return { items: [], total: totalDocs };
        }

        const data = await res.json();
        if (page === 1) {
          setProducts(data.docs);
        } else {
          setProducts((prev) => [...prev, ...data.docs]);
        }
        setTotal(data.totalDocs);
        return { items: data.docs, total: data.totalDocs };
      } catch (error) {
        console.error("Error fetching products:", error);
        toast.error("Failed to load products");
        return { items: [], total: 0 };
      }
    },
    [userId, disableFetch],
  );

  const handleBellClick = useCallback(
    (e: React.MouseEvent, review: string, status?: string) => {
      e.stopPropagation();
      setAdminReview({ review, status });
    },
    [],
  );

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
    [router],
  );
  const handleDeleteSuccess = useCallback((id: string) => {
    setProducts((prev) => prev.filter((p) => p.id !== id));
    setDisableFetch(true);
  }, []);
  // Optimized render function with memoization
  const renderProduct = useCallback(
    (product: Product) => (
      <ProductCard
        key={product.id}
        product={product}
        onBellClick={handleBellClick}
        onArrowClick={handleArrowClick}
        onProductClick={handleProductClick}
        onDeleteSuccess={handleDeleteSuccess}
      />
    ),
    [
      handleBellClick,
      handleArrowClick,
      handleProductClick,
      handleDeleteSuccess,
    ],
  );

  // Memoize the empty state component
  const emptyState = useMemo(
    () => (
      <CreateNew
        messg="No products available. Create your first product!"
        link="create/product"
        moduleName="Product"
      />
    ),
    [],
  );

  return (
    <div className="relative overflow-x-hidden px-5 sm:px-6">
      {products.length === 0 ? (
        emptyState
      ) : (
        <InfiniteScrollList
          fetchData={fetchProducts}
          renderItem={renderProduct}
          // initialItems={initialProducts}
          initialItems={products}
          totalItems={totalDocs}
        />
      )}

      <SpaceModal
        title="Admin Review"
        description={
          adminReview?.status === "approved"
            ? "Your product has been approved by admin."
            : "This product is not approved by admin..."
        }
        isOpen={!!adminReview}
        onClose={closeModal}
      >
        {adminReview?.review &&
          (() => {
            const parts = adminReview.review.split(/\nSuggestion:/i);
            const reason = parts[0];
            const suggestion = parts[1];
            return (
              <>
                <span className="font-light text-sm">{reason}</span>
                {suggestion && (
                  <>
                    <br />
                    <br />
                    <strong className="font-extrabold text-base uppercase tracking-wide">
                      Suggestion:
                    </strong>{" "}
                    <span className="font-light text-sm">
                      {suggestion.trim()}
                    </span>
                  </>
                )}
              </>
            );
          })()}
      </SpaceModal>
    </div>
  );
};

export default memo(ProductsList);
