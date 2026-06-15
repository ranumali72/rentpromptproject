"use client";

import { useEffect, useState, useRef } from "react";
import { MessageCircle, User as UserIcon, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { useUser } from "@/app/context/UserContext";
import { useRedirectToSignIn } from "@/app/utils/redirectToSignIn";
import { CommentItem } from "./CommentItem";

const COMMENTS_PER_PAGE = 10;

interface BlogCommentsSectionProps {
  blogId: string;
}

// Skeleton for a single comment row
const CommentSkeleton = () => (
  <div className="flex gap-3 animate-pulse my-4">
    <div className="h-10 w-10 rounded-full bg-border/40 shrink-0" />
    <div className="flex-1 space-y-2 pt-1">
      <div className="h-3 w-36 rounded bg-border/40" />
      <div className="h-3 w-full rounded bg-border/40" />
      <div className="h-3 w-4/5 rounded bg-border/40" />
      <div className="flex gap-4 mt-1">
        <div className="h-3 w-8 rounded bg-border/40" />
        <div className="h-3 w-12 rounded bg-border/40" />
      </div>
    </div>
  </div>
);

export const BlogCommentsSection = ({ blogId }: BlogCommentsSectionProps) => {
  const { user } = useUser();
  const redirectToSignIn = useRedirectToSignIn();

  const [comments, setComments] = useState<any[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [newComment, setNewComment] = useState("");
  const [loading, setLoading] = useState(false);
  const [isLoadingInitial, setIsLoadingInitial] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [hasLoadedComments, setHasLoadedComments] = useState(false);
  const [showActionButtons, setShowActionButtons] = useState(false);

  const sectionRef = useRef<HTMLDivElement>(null);
  const bottomSentinelRef = useRef<HTMLDivElement>(null);
  const isFetchingRef = useRef(false); // prevent duplicate fetches

  const fetchComments = async (pageNum: number, reset = false) => {
    if (isFetchingRef.current) return;
    isFetchingRef.current = true;

    try {
      if (pageNum === 1) {
        setIsLoadingInitial(true);
      } else {
        setIsLoadingMore(true);
      }

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/blog-comments?where[blog][equals]=${blogId}&where[status][equals]=approved&where[parentComment][exists]=false&sort=-createdAt&limit=${COMMENTS_PER_PAGE}&page=${pageNum}&depth=2`,
        {
          method: "GET",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
        }
      );

      if (res.ok) {
        const data = await res.json();
        const newDocs: any[] = data.docs || [];
        
        if (pageNum === 1) {
          try {
            // Fetch absolute total count (including replies) for YouTube style total
            const totalRes = await fetch(
              `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/blog-comments?where[blog][equals]=${blogId}&where[status][equals]=approved&limit=1&depth=0`
            );
            const totalData = await totalRes.json();
            setTotalCount(totalData.totalDocs || 0);
          } catch (e) {
            console.error(e);
          }
        }

        setHasMore(data.hasNextPage ?? false);
        setCurrentPage(pageNum);

        if (reset || pageNum === 1) {
          setComments(newDocs);
        } else {
          setComments((prev) => [...prev, ...newDocs]);
        }
      }
    } catch (error) {
      console.error("Error fetching comments:", error);
    } finally {
      setIsLoadingInitial(false);
      setIsLoadingMore(false);
      isFetchingRef.current = false;
    }
  };

  // Initial load: trigger when section scrolls into view
  useEffect(() => {
    if (hasLoadedComments || !blogId) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && !hasLoadedComments) {
          setHasLoadedComments(true);
          fetchComments(1);
        }
      },
      { threshold: 0.1, rootMargin: "200px" }
    );

    if (sectionRef.current) observer.observe(sectionRef.current);
    return () => {
      if (sectionRef.current) observer.unobserve(sectionRef.current);
    };
  }, [blogId, hasLoadedComments]);

  // Infinite scroll: watch bottom sentinel
  useEffect(() => {
    if (!hasLoadedComments || !hasMore || isLoadingMore) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasMore && !isFetchingRef.current) {
          fetchComments(currentPage + 1);
        }
      },
      { threshold: 0.1, rootMargin: "100px" }
    );

    if (bottomSentinelRef.current) observer.observe(bottomSentinelRef.current);
    return () => {
      if (bottomSentinelRef.current) observer.unobserve(bottomSentinelRef.current);
    };
  }, [hasLoadedComments, hasMore, isLoadingMore, currentPage]);

  const handleSubmit = async () => {
    if (!user) {
      redirectToSignIn();
      return;
    }
    if (!newComment.trim()) return;

    setLoading(true);
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/blog-comments`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({
            blog: blogId,
            content: newComment,
            // status is set by backend defaultValue — not sent from client
          }),
        }
      );

      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "Failed to add comment");

      // Prepend the new comment to the top without refetching
      const newDoc = data.doc || data;
      setComments((prev) => [newDoc, ...prev]);
      setTotalCount((prev) => prev + 1);
      setNewComment("");
      setShowActionButtons(false);
    } catch (error) {
      console.error(error);
      toast.error("Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  // Called by CommentItem when a comment is deleted/edited
  const handleCommentMutated = () => {
    fetchComments(1, true);
  };

  let userAvatar = (user as any)?.externalProfileImage || null;
  if (!userAvatar && (user as any)?.profileImage) {
    const pImage = (user as any).profileImage;
    if (typeof pImage === 'string') {
      userAvatar = pImage.startsWith('http') ? pImage : `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}${pImage}`;
    } else if (typeof pImage === 'object' && pImage.url) {
      userAvatar = pImage.url.startsWith('http') ? pImage.url : `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}${pImage.url}`;
    }
  }

  return (
    <div ref={sectionRef} className="mt-10 border-t border-border pt-8">
      <div className="flex items-center gap-3 mb-6">
        <h2 className="text-xl font-bold text-foreground">
          {totalCount} {totalCount === 1 ? "Comment" : "Comments"}
        </h2>
      </div>

      {/* Add comment input */}
      <div className="mb-10 flex gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-secondary">
          {userAvatar ? (
            <img src={userAvatar} alt="Your Profile" className="h-full w-full object-cover" />
          ) : (
            <UserIcon className="h-5 w-5 text-muted-foreground" />
          )}
        </div>
        <div className="flex-1 flex flex-col">
          <textarea
            value={newComment}
            onFocus={() => setShowActionButtons(true)}
            onChange={(e) => {
              e.target.style.height = "auto";
              e.target.style.height = `${e.target.scrollHeight}px`;
              setNewComment(e.target.value);
            }}
            rows={1}
            placeholder="Add a comment..."
            className="w-full resize-none border-b border-border bg-transparent py-2 text-sm text-foreground focus:outline-none focus:border-primary transition-colors overflow-hidden min-h-[36px]"
            maxLength={2000}
          />
          {showActionButtons && (
            <div className="flex justify-end gap-2 mt-2">
              <button
                onClick={() => {
                  setNewComment("");
                  setShowActionButtons(false);
                }}
                className="rounded-full px-4 py-1.5 text-sm font-semibold hover:bg-secondary transition-colors text-foreground"
              >
                Cancel
              </button>
              <button
                onClick={handleSubmit}
                disabled={loading || !newComment.trim()}
                className="flex items-center gap-2 rounded-full bg-primary px-4 py-1.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                Comment
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Comments list */}
      <div className="space-y-4">
        {/* Initial loading skeletons */}
        {isLoadingInitial ? (
          <>
            <CommentSkeleton />
            <CommentSkeleton />
            <CommentSkeleton />
          </>
        ) : comments.length > 0 ? (
          <>
            {comments.map((comment) => (
              <CommentItem
                key={comment.id}
                comment={comment}
                blogId={blogId}
                onReplyAdded={handleCommentMutated}
                onCountChange={(delta) => setTotalCount((prev) => Math.max(0, prev + delta))}
                onDelete={(id, countDeleted = 1) => {
                  setComments((prev) => prev.filter((c) => c.id !== id));
                  setTotalCount((prev) => Math.max(0, prev - countDeleted));
                }}
              />
            ))}

            {/* Bottom sentinel for infinite scroll */}
            <div ref={bottomSentinelRef} className="h-1" />

            {/* Loading more skeleton */}
            {isLoadingMore && (
              <div className="space-y-4 mt-2">
                <CommentSkeleton />
                <CommentSkeleton />
                <CommentSkeleton />
              </div>
            )}

            {/* End of comments */}
            {!hasMore && comments.length > 0 && (
              <p className="text-center text-xs text-muted-foreground py-4">
                No more comments
              </p>
            )}
          </>
        ) : (
          !isLoadingInitial && (
            <div className="rounded-xl border-2 border-dashed border-border py-10 text-center text-sm text-muted-foreground">
              <MessageCircle className="mx-auto mb-4 h-10 w-10 text-muted-foreground/60" />
              <p>No comments yet. Be the first to start the discussion!</p>
            </div>
          )
        )}
      </div>
    </div>
  );
};
