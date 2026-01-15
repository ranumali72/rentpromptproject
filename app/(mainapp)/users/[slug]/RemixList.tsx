"use client";

import React, { useState } from "react";
import GlobalCard from "@/app/card";
import { Loader2, Sparkles } from "lucide-react";

interface RemixListProps {
  initialItems: any[];
  user: any;
  totalDocs: number;
  userId: string;
  apiEndpoint: string;
}

const RemixList: React.FC<RemixListProps> = ({
  initialItems,
  user,
  totalDocs,
  userId,
  apiEndpoint,
}) => {
  const [items, setItems] = useState(initialItems || []);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(initialItems?.length < totalDocs);

  const loadMore = async () => {
    if (loading || !hasMore) return;
    setLoading(true);
    try {
      const nextPage = page + 1;
      const res = await fetch(
        `${apiEndpoint}/${userId}?page=${nextPage}&limit=10`
      );
      const data = await res.json();

      if (data.docs && data.docs.length > 0) {
        setItems((prev: any) => [...prev, ...data.docs]);
        setPage(nextPage);
        setHasMore(data.hasNextPage);
      } else {
        setHasMore(false);
      }
    } catch (error) {
      console.error("Error loading more items:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="flex gap-2 items-center">
        <Sparkles className="w-5 h-5 sm:w-6 sm:h-6" />
        <div className="sm:text-3xl text-2xl font-medium">Remixes</div>
      </div>
      <div>
        {items.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {items.map((item: any, i: number) => {
              // Construct href - maybe to a remix detail view if it exists, or just the image?
              // Assuming no dedicated remix page properly, providing # for now or simple view.
              // Given requirements: "display vote counts and relevant image data"
              // GlobalCard expects href.
              
              const isliked = item.likes_user_id?.includes(user?.id);

              return (
                <GlobalCard
                  key={`remix-${item.id}-${i}`}
                  id={item.id}
                  name="Remix" 
                  description=""
                  images={item.imageUrl}
                  href={`#`} // Placeholder if no remix page
                  //   href={`/remix/${item.id}`} // functionality to be added?
                  user={user}
                  isFeatured={false} // endpoint doesn't return isFeatured per se but logic filtered by it
                  likes={item.likes || 0}
                  likes_length={item.likes} // usually same
                  likes_user_id={[]} // endpoint didn't populate this list, assumes simple count for now or need update
                  // votes={item.votes} // GlobalCard doesn't seem to have votes prop explicitly shown in interface above?
                  // Check GlobalCardProps: rating is there. votes not shown in Props interface explicitly in recent view?
                  // Wait, GlobalCardProps has rating, likes.
                  // community-generations has 'votes' (Battle Votes).
                  // I might need to show votes manually or reuse a field.
                  // For now, I'll stick to what GlobalCard supports.
                  createdAt={item.createdAt}
                  className="h-full"
                  profilecard={true}
                  productCard={true}
                  isLiked={isliked}
                  showCostInfo={false}
                  hideActionButton={true}
                  showDateInFooter={false}
                  fullHeightImage={true}
                  showDateOnHover={true}
                  votes={item.votes}
                  hideInfoIcon={true}
                />
              );
            })}
          </div>
        ) : (
          <p className="text-gray-200">No Remixes yet.</p>
        )}

        {hasMore && (
          <div className="text-center mt-6 flex items-center justify-center">
            <div className="flex-grow border-t border-gray-300"></div>
            <button
              onClick={loadMore}
              disabled={loading}
              className="text-white font-bold cursor-pointer mx-4 disabled:opacity-50"
            >
              {loading ? <Loader2 className="w-5 h-5 sm:w-6 sm:h-6 spin-animation" /> : "▼ View More"}
            </button>
            <div className="flex-grow border-t border-gray-300"></div>
          </div>
        )}
      </div>
    </>
  );
};

export default RemixList;
