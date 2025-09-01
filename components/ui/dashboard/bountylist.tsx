"use client";
import React, { useEffect, useState, useCallback, useMemo } from "react";
import Link from "next/link";
import { BellRing, Pencil } from "lucide-react";
import { DotsHorizontalIcon } from "@heroicons/react/outline";
import { Badge } from "@/components/ui/badge";
import { useRouter } from "next/navigation";
import { getStatusColorClass } from "@/lib/utils";
import Image from "next/image";
import dynamic from "next/dynamic";
import { useSearchParams } from "next/navigation";

const ActionBtn = dynamic(() => import("./actionbtn"), {
  loading: () => <div className="w-16 h-8 bg-gray-600 animate-pulse rounded" />,
  ssr: false,
});

const CreateNew = dynamic(() => import("./createnew"), {
  loading: () => <div className="w-full h-32 bg-gray-600 animate-pulse rounded" />,
  ssr: false,
});

const InfiniteScrollList = dynamic(() => import("./InfiniteScrollList"), {
  loading: () => <div className="w-full h-64 bg-gray-600 animate-pulse rounded" />,
  ssr: false,
});

const SpaceModal = dynamic(() => import("@/components/SpaceModal").then(mod => ({ default: mod.SpaceModal })), {
  loading: () => null,
  ssr: false,
});

interface BountyListProps {
  initialBounty?: any[];
  totalDocs?: number;
  userId: string;
  token?: any;
  title?: string;
  limit: number;
}

const BountyItem = React.memo<{
  data: any;
  isRead: boolean;
  onBellClick: (e: React.MouseEvent, review: any, id: string) => void;
  onNavigate: (slug: string) => void;
}>(({ data, onBellClick, onNavigate, isRead }) => {
  const router = useRouter();

  const formattedDate = useMemo(() => {
    return new Date(data.createdAt).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  }, [data.createdAt]);

  const truncatedTitle = useMemo(() => {
    if (!data.title) return "No Title Available";
    return data.title.length > 100 ? `${data.title.substring(0, 100)}...` : data.title;
  }, [data.title]);

  const truncatedContent = useMemo(() => {
    if (!data.content) return "No Content Available";
    return data.content.length > 500 ? `${data.content.substring(0, 500)}...` : data.content;
  }, [data.content]);

  const statusBadgeClass = useMemo(() => {
    return getStatusColorClass(data.status, "status");
  }, [data.status]);

  const handleClick = useCallback(
    (e: React.MouseEvent) => {
      const target = e.target as HTMLElement;
      if (!target.closest(".prevent-navigation")) {
        onNavigate(data.slug);
      }
    },
    [data.slug, onNavigate]
  );

  const handlePrefetch = useCallback(() => {
    router.prefetch(`/bounties/${data.slug}`);
  }, [router, data.slug]);

  const isUnread = useMemo(() => {
  if (!data.adminReview) return false;
  const key = `bounty-review-${data.id}`;
  const stored = localStorage.getItem(key);
  return !isRead && stored !== data.adminReview;
}, [data.adminReview, data.id, isRead]);

  return (
    <article
      className="md:flex items-center bg-dash-foreground rounded-lg shadow-lg overflow-hidden w-full mx-auto cursor-pointer"
      onClick={handleClick}
    >
      <div className="p-4 text-white w-full">
        <div className="flex justify-between items-center text-xs text-gray-400 mb-3">
          <div>{formattedDate}</div>
          <div className="flex gap-1 items-center">
            {data.adminReview && (
              <div
                className="cursor-pointer hover:bg-indigo-800 rounded-full p-2 prevent-navigation relative"
                onClick={(e) => onBellClick(e, data.adminReview, data.id)}
              >
                <BellRing size={18} />
               {isUnread && (
  <span className="absolute -top-1 -right-1 bg-red-600 text-white text-[10px] font-semibold w-4 h-4 rounded-full flex items-center justify-center shadow">
    1
  </span>
)}

              </div>
            )}
            {data.status !== "completed" && (
              <div className="relative group prevent-navigation">
                <button className="p-2 text-white hover:bg-indigo-800 rounded-full focus:outline-none">
                  <DotsHorizontalIcon className="h-5 w-5 text-gray-400" onClick={(e) => e.stopPropagation()} />
                </button>
                <div className="hidden group-focus-within:block absolute right-0 mt-2 w-32 bg-indigo-800 rounded-lg shadow-lg z-10">
                  <Link
                    href={`/dashboard/create/bounty?Id=${data?.id}`}
                    className="flex items-center text-white p-2 hover:bg-indigo-700 rounded-t-lg"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <Pencil className="text-gray-400 h-4 w-4 mr-2" />
                    Edit
                  </Link>
                  {(data?.status === "pending" || data?.status === "denied") && (
                    <div className="flex items-center text-white space-x-2 hover:bg-indigo-700 rounded-b-lg">
                      <ActionBtn
                        slug={data.id}
                        collectionName="bounties"
                        pageName="bountie"
                        className="flex items-center w-full gap-2 p-2"
                        onClick={(e) => e.stopPropagation()}
                      />
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1 text-2xl font-medium">
          <div>
            <Image
              src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
              alt="coin"
              className="h-6 w-6"
              width={24}
              height={24}
              loading="lazy"
              placeholder="blur"
              blurDataURL="data:image/svg+xml;base64,..."
            />
          </div>
          <p>{data.estimatedPrice}</p>
        </div>

        <h2 className="text-lg font-semibold mb-2 break-all whitespace-normal capitalize">
          <Link onMouseEnter={handlePrefetch} href={`/bounties/${data.slug}`}>
            {truncatedTitle}
          </Link>
        </h2>

        <p className="text-sm text-gray-300 mb-3 break-all whitespace-normal">{truncatedContent}</p>

        <div className="flex items-center justify-between text-gray-400">
          <Badge className={`${statusBadgeClass} text-gray-200 px-3 py-1 rounded-md cursor-default`}>
            {data.status ? data.status.charAt(0).toUpperCase() + data.status.slice(1) : "Unknown Status"}
          </Badge>

          {data.bountyType && (
            <Badge className="bg-purple-500 hover:bg-purple-600 text-white px-3 py-1 rounded-md cursor-default">
              {data.bountyType
                ? data.bountyType.charAt(0).toUpperCase() +
                  data.bountyType.slice(1)
                : "Unknown BountyType"}
            </Badge>
          )}
        </div>
      </div>
    </article>
  );
});

BountyItem.displayName = "BountyItem";

const BountyList: React.FC<BountyListProps> = ({
  initialBounty = [],
  totalDocs = 0,
  userId,
  title,
  token,
  limit,
}) => {
  const [bountyData, setBountyData] = useState(initialBounty);
  const [totalItems, setTotalItems] = useState(totalDocs);
  const [adminReview, setAdminReview] = useState(null);
  const [readMap, setReadMap] = useState<Record<string, boolean>>({});
  const router = useRouter();
  const searchParams = useSearchParams();
  const isUpdated = searchParams?.get("updated") === "true";

  const handleBellClick = useCallback((e: React.MouseEvent, review: any, id: string) => {
    e.stopPropagation();
    if (review) {
      setAdminReview(review);
      localStorage.setItem(`bounty-review-${id}`, review);
      setReadMap(prev => ({ ...prev, [id]: true }));
    }
  }, []);

  const closeModal = useCallback(() => {
    setAdminReview(null);
  }, []);

  const handleNavigate = useCallback((slug: string) => {
    router.push(`/bounties/${slug}`);
  }, [router]);

  const fetchBounties = useCallback(async (page: number) => {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000);

      const res = await fetch(`${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/bounties/my-bounties?limit=${limit}&page=${page}&depth=0`, {
         method: "GET",
      credentials: "include",
      headers: {
        Authorization: `JWT ${token}`,
      },
      });

      clearTimeout(timeoutId);

      if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);

      const data = await res.json();
      return { items: data.docs, total: data.totalDocs };
    } catch (error) {
      console.error("Error fetching bounties:", error);
      return { items: [], total: 0 };
    }
  }, [userId, limit]);

  const renderBounties = useCallback((data: any) => (
    <BountyItem
      key={data.id}
      data={data}
      isRead={readMap[data.id] || false}
      onBellClick={handleBellClick}
      onNavigate={handleNavigate}
    />
  ), [handleBellClick, handleNavigate, readMap]);

  const shouldShowEmpty = useMemo(() => bountyData.length === 0, [bountyData.length]);

  useEffect(() => {
    if (isUpdated) {
      const loadInitial = async () => {
        const result = await fetchBounties(1);
        setBountyData(result.items || []);
        setTotalItems(result.total || 0);
      };

      loadInitial();
    }
  }, [isUpdated, fetchBounties]);

  return (
    <div className="relative overflow-x-hidden">
      {shouldShowEmpty ? (
        <CreateNew
          messg="No bounty available. Create your first bounty!"
          link="create/bounty"
          moduleName="Bounty"
        />
      ) : (
        <InfiniteScrollList
          fetchData={fetchBounties}
          renderItem={renderBounties}
          initialItems={bountyData}
          totalItems={totalItems}
        />
      )}

      {adminReview && (
        <SpaceModal
          title="Admin Review"
          description=""
          isOpen={Boolean(adminReview)}
          onClose={closeModal}
        >
          <div className="space-y-4">
            <p><strong className="text-red-500 font-bold">Reason:</strong> {adminReview.split("\n")[0] || "No reason provided"}</p>
            {adminReview.includes("\nSuggestion:") && (
              <p><strong className="text-green-500 font-bold">Suggestion:</strong> {adminReview.split("\nSuggestion:")[1] || "No suggestions available"}</p>
            )}
          </div>
        </SpaceModal>
      )}
    </div>
  );
};

export default React.memo(BountyList);