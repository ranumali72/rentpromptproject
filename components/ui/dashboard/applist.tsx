"use client";
import React, { useCallback, useMemo, useState } from "react";
import Link from "next/link";
import { BellRing, Pencil } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { DotsHorizontalIcon } from "@heroicons/react/outline";
import { useRouter } from "next/navigation";
import { getStatusColorClass } from "@/lib/utils";
import Image from "next/image";
import dynamic from "next/dynamic";

// Lazy load non-critical components
const ActionBtn = dynamic(() => import("./actionbtn"), {
  loading: () => <div className="w-16 h-8 bg-gray-600 animate-pulse rounded" />,
  ssr: false
});

const CreateNew = dynamic(() => import("./createnew"), {
  loading: () => <div className="w-full h-32 bg-gray-600 animate-pulse rounded" />,
  ssr: false
});

const InfiniteScrollList = dynamic(() => import("./InfiniteScrollList"), {
  loading: () => <div className="w-full h-64 bg-gray-600 animate-pulse rounded" />,
  ssr: false
});

const SpaceModal = dynamic(() => import("@/components/SpaceModal").then(mod => ({ default: mod.SpaceModal })), {
  loading: () => null,
  ssr: false
});

const ImageSlider = dynamic(() => import("@/components/ImageSlider"), {
  loading: () => <div className="w-full h-48 bg-gray-600 animate-pulse rounded" />,
  ssr: false
});

interface AIAppListProps {
  initialRapps?: any[];
  totalDocs?: number;
  userId: string;
  title?: string;
  limit: number;
}

// Memoized AI App item component
const AIAppItem = React.memo<{
  data: any;
  onBellClick: (e: React.MouseEvent, review: any) => void;
  onNavigate: (slug: string) => void;
  onArrowClick: (e: React.MouseEvent) => void;
}>(({ data, onBellClick, onNavigate, onArrowClick }) => {
  const router = useRouter();
  
  // Memoize expensive computations
  const formattedDate = useMemo(() => {
    return new Date(data.createdAt).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  }, [data.createdAt]);

  const truncatedName = useMemo(() => {
    if (!data.name) return "No name Available";
    return data.name.length > 45 ? `${data.name.substring(0, 45)}...` : data.name;
  }, [data.name]);

  const truncatedDescription = useMemo(() => {
    if (!data.description) return "No description Available";
    return data.description.length > 250 ? `${data.description.substring(0, 250)}...` : data.description;
  }, [data.description]);

  const statusBadgeClass = useMemo(() => {
    return getStatusColorClass(data.status, "status");
  }, [data.status]);

  const imageUrls = useMemo(() => {
    return data?.images?.map((img: any) => img?.image?.url).filter(Boolean) || [];
  }, [data.images]);

  const handleClick = useCallback((e: React.MouseEvent) => {
    const target = e.target as HTMLElement;
    if (!target.closest(".prevent-navigation")) {
      onNavigate(data.slug);
    }
  }, [data.slug, onNavigate]);

  const handlePrefetch = useCallback(() => {
    router.prefetch(`/ai-apps/${data.slug}`);
  }, [router, data.slug]);

  return (
    <article
      className="md:flex items-center bg-dash-foreground rounded-lg shadow-lg overflow-hidden md:h-60 md:mx-6 cursor-pointer"
      onClick={handleClick}
    >
      {/* Left Image Section */}
      <div className="md:w-1/4">
        <div className="">
          {imageUrls.length > 0 ? (
            <ImageSlider
              urls={imageUrls}
              onArrowClick={onArrowClick}
            />
          ) : (
            <Image
              src="https://pub-9991e1a416ba46d0a4bef06e046435a1.r2.dev/placeholder-09.webp"
              alt="App list"
              width={350}
              height={400}
              loading="lazy"
              placeholder="blur"
              blurDataURL="data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzUwIiBoZWlnaHQ9IjQwMCIgdmlld0JveD0iMCAwIDM1MCA0MDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSIzNTAiIGhlaWdodD0iNDAwIiBmaWxsPSIjZjlmYWZiIi8+Cjwvc3ZnPgo="
              sizes="(max-width: 768px) 100vw, 350px"
            />
          )}
        </div>
      </div>
      
      {/* Right Content Section */}
      <div className="md:w-3/4 p-5 text-white">
        <div className="flex justify-between text-xs text-gray-400 mb-1">
          <div>{formattedDate}</div>
          <div className="flex gap-2 items-center">
            <div className="relative group prevent-navigation">
              <button
                className="p-2 text-white hover:bg-indigo-800 rounded-full focus:outline-none"
                onClick={(e) => e.stopPropagation()}
              >
                <DotsHorizontalIcon className="h-5 w-5 text-gray-400" />
              </button>
              <div className="hidden group-focus-within:block absolute right-0 mt-2 w-32 bg-indigo-800 rounded-lg shadow-lg z-10">
                <Link
                  href="https://rentprompts.ai/dashboard/projects"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center text-white p-2 hover:bg-indigo-700 rounded-t-lg"
                  onClick={(e) => e.stopPropagation()}
                >
                  <Pencil className="text-gray-400 h-4 w-4 mr-2" />
                  Edit
                </Link>
                <div className="flex items-center text-white space-x-2 hover:bg-indigo-700 rounded-b-lg">
                  <ActionBtn
                    slug={data.id}
                    collectionName="rapps"
                    className="flex items-center space-x-2 p-2 gap-2 prevent-navigation w-full"
                    onClick={(e) => e.stopPropagation()}
                  />
                </div>
              </div>
            </div>
            {data.adminReview && (
              <div
                className="cursor-pointer hover:bg-indigo-800 rounded-full p-2 prevent-navigation"
                onClick={(e) => onBellClick(e, data.adminReview)}
              >
                <BellRing size={18} />
              </div>
            )}
          </div>
        </div>
        
        <h2 className="text-lg font-semibold mb-2 break-all whitespace-normal">
          <Link 
            onMouseEnter={handlePrefetch}
            href={`/ai-apps/${data.slug}`}
          >
            {truncatedName}
          </Link>
        </h2>
        
        <p className="text-sm text-gray-300 mb-2 break-all whitespace-normal">
          {truncatedDescription}
        </p>
        
        <div className="flex justify-between gap-1 text-base font-medium text-gray-400">
          <div className="flex items-center gap-2">
            <Badge className="bg-indigo-300">
              <div>
                <Image 
                  src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`} 
                  alt="coin" 
                  className="h-5 w-5" 
                  width={20} 
                  height={20}
                  loading="lazy"
                />
              </div>
              <p className="pl-1 text-sm">{data.price}</p>
            </Badge>

            <Badge
              className={`${statusBadgeClass} text-gray-200 px-3 py-1 rounded-md cursor-default`}
            >
              {data.status
                ? data.status.charAt(0).toUpperCase() + data.status.slice(1)
                : "Unknown Status"}
            </Badge>
          </div>
          
          <div className="flex items-center gap-2 text-gray-400">
            {data.product_type && (
              <Badge className="bg-purple-500 hover:bg-purple-600 text-white rounded-lg cursor-default">
                {data.product_type}
              </Badge>
            )}
          </div>
        </div>
      </div>
    </article>
  );
});

AIAppItem.displayName = "AIAppItem";

const AIAppList: React.FC<AIAppListProps> = ({
  initialRapps = [],
  totalDocs = 0,
  userId,
  title,
  limit,
}) => {
  const [rapps, setRapps] = useState(initialRapps);
  const [adminReview, setAdminReview] = useState(null);
  const router = useRouter();

  // Memoize callbacks to prevent unnecessary re-renders
  const handleBellClick = useCallback((e: React.MouseEvent, review: any) => {
    e.stopPropagation();
    if (review) {
      setAdminReview(review);
    }
  }, []);

  const closeModal = useCallback(() => {
    setAdminReview(null);
  }, []);

  const handleNavigate = useCallback((slug: string) => {
    router.push(`/ai-apps/${slug}`);
  }, [router]);

  const handleArrowClick = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
  }, []);

  // Optimized fetch function with better error handling
  const fetchRapps = useCallback(async (page: number) => {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000);
      
      const res = await fetch(`/api/rapps?creator=${userId}&page=${page}`, {
        signal: controller.signal,
        headers: {
          'Content-Type': 'application/json',
        },
      });
      
      clearTimeout(timeoutId);
      
      if (!res.ok) {
        throw new Error(`HTTP error! status: ${res.status}`);
      }
      
      const data = await res.json();
      return { items: data.docs, total: data.totalDocs };
    } catch (error) {
      console.error('Error fetching apps:', error);
      return { items: [], total: 0 };
    }
  }, [userId]);

  // Memoized render function
  const renderRapp = useCallback((data: any) => (
    <AIAppItem
      key={data.id}
      data={data}
      onBellClick={handleBellClick}
      onNavigate={handleNavigate}
      onArrowClick={handleArrowClick}
    />
  ), [handleBellClick, handleNavigate, handleArrowClick]);

  // Check if we should show empty state
  const shouldShowEmpty = useMemo(() => {
    return rapps.length === 0;
  }, [rapps.length]);

  return (
    <div className="relative overflow-x-hidden">
      {shouldShowEmpty ? (
        <CreateNew
          messg="No Apps available. Create your first AI App!"
          link="https://rentprompts.ai/dashboard"
          moduleName="AI Apps"
        />
      ) : (
        <InfiniteScrollList
          fetchData={fetchRapps}
          renderItem={renderRapp}
          initialItems={initialRapps}
          totalItems={totalDocs}
        />
      )}
      
      {adminReview && (
        <SpaceModal
          title="Admin Review"
          description="This blog is not approved by admin..."
          isOpen={Boolean(adminReview)}
          onClose={closeModal}
        >
          {adminReview}
        </SpaceModal>
      )}
    </div>
  );
};

export default React.memo(AIAppList);