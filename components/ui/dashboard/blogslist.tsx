"use client";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { BellRing, Pencil } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { DotsVerticalIcon } from "@heroicons/react/outline";
import { useRouter } from "next/navigation";
import { capitalizeFirstLetter } from "@/lib/capitalizeFirstLetter";
import { getStatusColorClass } from "@/lib/utils";
import Image from "next/image";
import dynamic from "next/dynamic";
import { ListRowsSkeleton } from "@/components/ui/dashboard/skeletons";

// Lazy load components
// Chunk fallbacks below intentionally mirror the REAL layout of each piece. They used to
// be bare `animate-pulse rounded` boxes with no background and no shape, which rendered as
// formless grey slabs AFTER the route skeleton had already shown — so navigating here
// looked like "a generic loader, then the real one". Matching the shapes makes the handoff
// from the route's loading.tsx to these chunks invisible.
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
  }
);

interface Blog {
  id: string;
  slug: string;
  title?: string;
  content?: string;
  images?: (
    | { image?: { url: string } }
    | { url: string }
    | string
  )[];
  createdAt: string;
  status?: string;
  tags?: string;
  time?: number;
  adminReview?: string;
}

interface BlogListProps {
  initialBlogs?: Blog[];
  totalDocs?: number;
  userId: string;
  title?: string;
  role?: string;
  limit: number;
}

// Memoized Blog Item component
const BlogItem = React.memo<{
  data: Blog;
  onBellClick: (e: React.MouseEvent, review: string | undefined, status?: string) => void;
  onNavigate: (slug: string) => void;
  onDelete?: (deletedBlogId: string) => void;
  role?: string;
}>(({ data, onBellClick, onNavigate, onDelete , role }) => {
  const router = useRouter();
  
  // Helper function to get image URL from various formats
  const getImageUrl = () => {
    const imageData = data.images?.[0];
    
    // If no image data, return placeholder
    if (!imageData) {
      return "https://pub-9991e1a416ba46d0a4bef06e046435a1.r2.dev/placeholder-09.webp";
    }
    
    // If imageData is a string (media ID), handle it first
    if (typeof imageData === 'string') {
      if (imageData.length === 0) {
        return "https://pub-9991e1a416ba46d0a4bef06e046435a1.r2.dev/placeholder-09.webp";
      }
      // Check if it's already a URL
      if (imageData.startsWith('http://') || imageData.startsWith('https://') || imageData.startsWith('/')) {
        return imageData.trim();
      }
      // Otherwise, it's a media ID - construct the URL
      return `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/media/file/${imageData}`;
    }
    
    // If imageData is an object, check for nested image.url
    if (typeof imageData === 'object') {
      // Check if it has nested image object with url
      if ('image' in imageData && imageData.image?.url) {
        return imageData.image.url.trim();
      }
      // Check if it has direct url property
      if ('url' in imageData && imageData.url) {
        return imageData.url.trim();
      }
    }
    
    return "https://pub-9991e1a416ba46d0a4bef06e046435a1.r2.dev/placeholder-09.webp";
  };
  
  const [imgSrc, setImgSrc] = useState(getImageUrl());

  const formattedDate = useMemo(() => {
    return new Date(data.createdAt).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  }, [data.createdAt]);

  const truncatedTitle = useMemo(() => {
    if (!data.title) return "No title Available";
    return data.title.length > 45
      ? `${data.title.substring(0, 45)}...`
      : data.title;
  }, [data.title]);

  const truncatedContent = useMemo(() => {
    if (!data.content) return "No Content Available";
    return data.content.length > 250
      ? `${data.content.substring(0, 250)}...`
      : data.content;
  }, [data.content]);

  const statusBadgeClass = useMemo(() => {
    return getStatusColorClass(data.status, "status");
  }, [data.status]);

  const handleClick = useCallback(
    (e: React.MouseEvent) => {
      if (
        e.target instanceof HTMLElement &&
        e.target.closest(".prevent-navigation")
      ) {
        return;
      }
      onNavigate(data.slug);
    },
    [data.slug, onNavigate]
  );

  const handlePrefetch = useCallback(() => {
    router.prefetch(`/blog/${data.slug}`);
  }, [router, data.slug]);

  return (
    <article
      className="group md:flex items-stretch bg-card border border-border rounded-xl shadow-sm overflow-hidden md:min-h-56 md:mx-6 cursor-pointer transition-colors hover:border-primary/50"
      onClick={handleClick}
    >
      {/* Left Image Section */}
      <div className="md:w-1/4 bg-muted rounded-xl md:rounded-r-none overflow-hidden">
        <Image
          src={imgSrc}
          alt={data.title || "Unnamed Blog"}
          width={350}
          height={400}
          loading="lazy"
          placeholder="blur"
          blurDataURL="data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzUwIiBoZWlnaHQ9IjQwMCIgdmlld0JveD0iMCAwIDM1MCA0MDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSIzNTAiIGhlaWdodD0iNDAwIiBmaWxsPSIjZjlmYWZiIi8+Cjwvc3ZnPgo="
          sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 350px"
          className="object-cover w-full h-full md:h-56 rounded-xl md:rounded-r-none"
          onError={() =>
            setImgSrc(
              "https://pub-9991e1a416ba46d0a4bef06e046435a1.r2.dev/placeholder-09.webp"
            )
          }
        />
      </div>

      {/* Right Content Section */}
      <div className="md:w-3/4 p-0 sm:p-5 flex flex-col gap-3 text-card-foreground">
        <div className="flex justify-between items-center text-xs text-muted-foreground">
          <div>{formattedDate}</div>
          <div className="flex gap-2 items-center">
            <div className="relative group prevent-navigation">
              <button
                className="p-2 text-muted-foreground hover:bg-accent/40 rounded-full focus:outline-none"
                onClick={(e) => e.stopPropagation()}
              >
                <DotsVerticalIcon className="h-5 w-5" />
              </button>
              <div className="hidden group-focus-within:block absolute right-0 mt-2 w-40 bg-popover text-popover-foreground rounded-lg shadow-lg z-20 border border-border">
                <Link
                  href={`/dashboard/create/blog?Id=${data.id}`}
                  prefetch={true}
                  className="flex items-center p-2 hover:bg-accent/30 rounded-t-lg"
                  onClick={(e) => e.stopPropagation()}
                >
                  <Pencil className="h-4 w-4 mr-2" />
                  Edit
                </Link>
                {data.adminReview && (
                  <button
                    type="button"
                    className="flex w-full items-center p-2 hover:bg-accent/30"
                    onClick={(e) => onBellClick(e, data.adminReview, data.status)}
                  >
                    <BellRing className="h-4 w-4 mr-2" />
                    AI Review
                  </button>
                )}
                <div className="flex items-center space-x-2 hover:bg-accent/30 rounded-b-lg">
                  {( data.status !== "approved") && (
                    <ActionBtn
                      slug={data.id}
                      collectionName="blogs"
                      className="flex items-center gap-2 p-2 prevent-navigation w-full"
                      onClick={(e) => e.stopPropagation()}
                       onDeleteSuccess={() => onDelete?.(data.id)}
                    />
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        <h2 className="text-lg font-semibold break-words capitalize">
          <Link onMouseEnter={handlePrefetch} href={`/blog/${data.slug}`}>
            {truncatedTitle}
          </Link>
        </h2>

        <p className="text-sm text-muted-foreground break-words whitespace-pre-line first-letter:uppercase">
          {truncatedContent}
        </p>

        <div className="text-sm text-muted-foreground">
          Reading time: {data.time || "Unknown"} mins
        </div>

        <div className="flex items-center justify-between gap-3 text-muted-foreground">
          <div className="flex flex-wrap items-center gap-2 text-sm font-medium">
            <Badge className="bg-secondary text-secondary-foreground rounded-lg cursor-default">
              {capitalizeFirstLetter(data.tags || "Unknown Tags")}
            </Badge>
          </div>
          <Badge
            className={`${statusBadgeClass} px-3 py-1 rounded-md cursor-default`}
          >
            {capitalizeFirstLetter(data.status || "Unknown Status")}
          </Badge>
        </div>
      </div>
    </article>
  );
});

BlogItem.displayName = "BlogItem";

const BlogList: React.FC<BlogListProps> = ({
  initialBlogs = [],
  totalDocs = 0,
  userId,
  role,
  title,
  limit,
}) => {
  const [blogsData, setBlogsData] = useState(initialBlogs);
  const [adminReview, setAdminReview] = useState<{review: string, status?: string} | null>(null);
  const router = useRouter();

   const handleBlogDelete = useCallback((deletedBlogId: string) => {
    setBlogsData(prev => prev.filter(blog => blog.id !== deletedBlogId));
  }, []);

  useEffect(() => {
    if (initialBlogs.length > 0) {
      import("./InfiniteScrollList");
    }
  }, [initialBlogs.length]);

  const handleBellClick = useCallback(
    (e: React.MouseEvent, review: string | undefined, status?: string) => {
      e.stopPropagation();
      if (review) {
        setAdminReview({ review, status });
      }
    },
    []
  );

  const closeModal = useCallback(() => {
    setAdminReview(null);
  }, []);

  const handleNavigate = useCallback(
    (slug: string) => {
      router.push(`/blog/${slug}`);
    },
    [router]
  );

  const fetchBlogs = useCallback(
    async (page: number) => {
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 10000);

        const res = await fetch(
          `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/blogs/getuserBlog/${userId}?page=${page}&limit=${limit}`,
          {
            signal: controller.signal,
            credentials: "include",
          }
        );

        clearTimeout(timeoutId);

        if (!res.ok) {
          throw new Error(`HTTP error! status: ${res.status}`);
        }

        const data = await res.json();
        return { items: Object.freeze(data.docs), total: data.totalDocs };
      } catch (error) {
        console.error("Error fetching blogs:", error);
        return { items: [], total: 0 };
      }
    },
    [userId]
  );

  const renderBlogs = useCallback(
    (data: Blog) => (
      <BlogItem
        key={data.id}
        data={data}
        onBellClick={handleBellClick}
        onNavigate={handleNavigate}
        role={role}
        onDelete={handleBlogDelete}
      />
    ),
    [handleBellClick, handleNavigate, role]
  );

  return (
    <div className="relative overflow-x-hidden ">
      {blogsData.length === 0 ? (
        <CreateNew
          messg="No blogs available. Create your first blog!"
          link="create/blog"
          moduleName="Blog"
        />
      ) : (
        <InfiniteScrollList
          fetchData={fetchBlogs}
          renderItem={renderBlogs}
          initialItems={blogsData}
          totalItems={totalDocs}
        />
      )}

      {adminReview && (
        <SpaceModal
          title="Admin Review"
          description={
            adminReview?.status === "approved"
              ? "Your blog has been approved by admin."
              : "This blog is not approved by admin..."
          }
          isOpen={Boolean(adminReview)}
          onClose={closeModal}
        >
          {adminReview?.review && (() => {
            const parts = adminReview.review.split(/\nSuggestion:/i);
            const reason = parts[0];
            const suggestion = parts[1];
            return (
              <>
                <span className="font-light text-sm">{reason}</span>
                {suggestion && (
                  <>
                    <br /><br />
                    <strong className="font-extrabold text-base uppercase tracking-wide">Suggestion:</strong>{" "}
                    <span className="font-light text-sm">{suggestion.trim()}</span>
                  </>
                )}
              </>
            );
          })()}
        </SpaceModal>
      )}
    </div>
  );
};

export default React.memo(BlogList);
