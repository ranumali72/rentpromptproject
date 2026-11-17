"use client";

import { useState, useEffect } from "react";
import { toast } from "sonner";
import { MessageCircle, Edit, CheckCircle, User as UserIcon, Loader2 } from "lucide-react";
import { User as UserType } from "@/server/payload-types";
import Image from "next/image";
import Link from "next/link";
import { useRedirectToSignIn } from "@/app/utils/redirectToSignIn";
import { useUser } from "@/app/context/UserContext";
import { getProfileImageUrl } from "@/lib/utils";
import { getRelativeTime } from "@/lib/getRelativeTime";

interface Comment {
  id: string;
  user: {
    id: string;
    user_name?: string;
    email?: string;
    profileImage?: {
      url?: string;
    };
  };
  comment: string;
  verifiedPurchase?: boolean;
  // Null for comments posted before this field existed — omit the time
  // badge for those rather than showing a wrong/fabricated date.
  createdAt?: string | null;
}

interface ProductCommentsSectionProps {
  productId: string;
  user: UserType | null;
  onAddReview?: () => void;
}

const ProductCommentsSection = ({
  productId,
  user,
  onAddReview,
}: ProductCommentsSectionProps) => {
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState("");
  const [loading, setLoading] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editingComment, setEditingComment] = useState<string | null>(null);
  const [showActionButtons, setShowActionButtons] = useState(false);
  const { user: contextUser } = useUser();
  const activeUser = contextUser || user;
  const redirectToSignIn = useRedirectToSignIn();

  const PAGE_SIZE = 10;
  const [total, setTotal] = useState(0);
  const [loadingMore, setLoadingMore] = useState(false);

  // Loads a page of reviews. `append` adds the next page to the list; otherwise
  // the list is reset to the newest PAGE_SIZE (used on mount and after a post/edit).
  const fetchComments = async (append = false) => {
    try {
      // Public list — the backend serves the same cached response to every
      // visitor, so it is fetched without credentials (an authenticated request
      // only adds an auth round trip and, in production, skips the edge cache).
      // Edit/delete ownership is decided client-side from `comment.user.id`.
      // No Content-Type either: on a body-less cross-origin GET it only forced a
      // CORS preflight (an extra OPTIONS round trip) before every load.
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/products/comment/${productId}?limit=${PAGE_SIZE}&offset=${append ? comments.length : 0}`,
        {
          method: "GET",
        }
      );

      const data = await response.json();
      if (data.success) {
        const page: Comment[] = data.comments || [];
        setTotal(typeof data.total === "number" ? data.total : page.length);
        setComments((prev) => {
          if (!append) return page;
          const seen = new Set(prev.map((c) => c.id));
          return [...prev, ...page.filter((c) => !seen.has(c.id))];
        });
      }
    } catch (error) {
      console.error("Error fetching comments:", error);
    }
  };

  const handleShowMore = async () => {
    setLoadingMore(true);
    await fetchComments(true);
    setLoadingMore(false);
  };

  // NOT viewport-gated, deliberately. The heading renders `{comments.length} Reviews`,
  // so deferring this fetch makes the page state a wrong review count ("0 Reviews") for
  // anyone who jumps straight to the bottom and never scrolls back up through it.
  // The response is ~1 KB — not worth trading a visibly incorrect count for.
  useEffect(() => {
    fetchComments();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [productId]);

  // null = still checking. Only gates the input box; the review list stays public.
  const [canComment, setCanComment] = useState<boolean | null>(null);

  useEffect(() => {
    if (!activeUser?.id) {
      setCanComment(false);
      return;
    }
    let cancelled = false;
    // Positive results only: a purchase can't be undone, but a "no" can turn
    // into a "yes" at any time, so it is always re-checked.
    const cacheKey = `canComment:${activeUser.id}:${productId}`;
    try {
      if (sessionStorage.getItem(cacheKey) === "1") {
        setCanComment(true);
        return;
      }
    } catch {}
    setCanComment(null);
    (async () => {
      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/products/comment-eligibility/${productId}`,
          { method: "GET", credentials: "include" }
        );
        const data = await res.json();
        const allowed = res.ok && data.canComment === true;
        if (allowed) {
          try {
            sessionStorage.setItem(cacheKey, "1");
          } catch {}
        }
        if (!cancelled) setCanComment(allowed);
      } catch {
        // Fail open: the server still enforces the purchase check on submit.
        if (!cancelled) setCanComment(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [productId, activeUser?.id]);

  // Server returns newest first. No client-side reordering: sorting "my reviews
  // first" would break paging, since my older reviews may not be loaded yet.
  const sortedComments = comments;

  const handleAddComment = async () => {
    if (!activeUser?.id) {
      redirectToSignIn();
      return;
    }

    if (!newComment.trim()) {
      toast.error("Please enter a review");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/products/comment/${productId}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
          body: JSON.stringify({ comment: newComment.trim() }),
        }
      );

      let responseData;
      try {
        responseData = await response.json();
      } catch (e) {}

      if (response.ok) {
        toast.success("Review added successfully!");
        setNewComment("");
        setShowActionButtons(false);
        fetchComments();
        onAddReview?.();
      } else {
        toast.error(responseData?.error || "Failed to add review");
      }
    } catch (error) {
      console.error("Error adding comment:", error);
      toast.error("Failed to add review");
    } finally {
      setLoading(false);
    }
  };

  const handleEditComment = (commentId: string, commentText: string) => {
    setNewComment(commentText);
    setIsEditing(true);
    setEditingComment(commentId);
    setShowActionButtons(true);
  };

  const handleUpdateComment = async () => {
    if (!editingComment) return;

    setLoading(true);
    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/products/comment/${productId}/${editingComment}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
          body: JSON.stringify({ comment: newComment.trim() }),
        }
      );

      let responseData;
      try {
        responseData = await response.json();
      } catch (e) {}

      if (response.ok) {
        toast.success("Review updated successfully!");
        setNewComment("");
        setIsEditing(false);
        setEditingComment(null);
        setShowActionButtons(false);
        fetchComments();
        onAddReview?.();
      } else {
        toast.error(responseData?.error || "Failed to update review");
      }
    } catch (error) {
      console.error("Error updating comment:", error);
      toast.error("Failed to update review");
    } finally {
      setLoading(false);
    }
  };

  const handleCancelEdit = () => {
    setNewComment("");
    setIsEditing(false);
    setEditingComment(null);
    setShowActionButtons(false);
  };

  const userAvatar = getProfileImageUrl((activeUser as any)?.profileImage);

  return (
    // text-left pinned explicitly: this section gets embedded inside the
    // ebook PDP's `text-center` hero wrapper, and text-align inherits — without
    // this every review reads centered instead of left-aligned next to its avatar.
    <div id="comments" className="scroll-mt-24 rounded-lg border border-border p-6 text-left">
      <h2 className="text-xl font-bold text-foreground mb-6">
        {total} {total === 1 ? "Review" : "Reviews"}
      </h2>

      {/* Add / edit review input — only for buyers (or creator/admin) */}
      {canComment === false ? (
        <div className="mb-10 rounded-lg border border-dashed border-border px-4 py-3 text-sm text-muted-foreground">
          {activeUser?.id ? (
            "Only users who have purchased this product can write a review."
          ) : (
            <>
              <button
                onClick={redirectToSignIn}
                className="font-semibold text-primary hover:underline"
              >
                Sign in
              </button>{" "}
              and purchase this product to write a review.
            </>
          )}
        </div>
      ) : (
      <div className="mb-10 flex gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-secondary">
          {userAvatar ? (
            // next/image (not a raw <img>) so the avatar is served at display size —
            // the default placeholder avatar is a 2720x2720 source, which this 40px
            // slot was downloading in full (259 KB, the single largest asset on the
            // product page). Matches how comment-author avatars are rendered below.
            <Image
              width={40}
              height={40}
              src={userAvatar}
              alt="Your Profile"
              className="h-full w-full object-cover"
            />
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
            placeholder="Share your thoughts about this product..."
            className="w-full resize-none border-b border-border bg-transparent py-2 text-sm text-foreground focus:outline-none focus:border-primary transition-colors overflow-hidden min-h-[36px]"
            maxLength={1000}
          />
          {showActionButtons && (
            <div className="flex justify-end gap-2 mt-2">
              <button
                onClick={handleCancelEdit}
                className="rounded-full px-4 py-1.5 text-sm font-semibold hover:bg-secondary transition-colors text-foreground"
              >
                Cancel
              </button>
              <button
                onClick={isEditing ? handleUpdateComment : handleAddComment}
                disabled={loading || !newComment.trim()}
                className="flex items-center gap-2 rounded-full bg-primary px-4 py-1.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                {isEditing ? "Update" : "Review"}
              </button>
            </div>
          )}
        </div>
      </div>
      )}

      {/* Reviews list — @handle + relative time on the top line, review text
          tightly grouped below it, edit action underneath. No like/dislike
          counts — userComment (see productComments.ts) doesn't track
          reactions, so that's left out rather than faked. createdAt is null
          for reviews posted before that field existed, so the time badge
          just omits itself for those. */}
      <div className="divide-y divide-border">
        {sortedComments.length === 0 ? (
          <div className="rounded-xl border-2 border-dashed border-border py-10 text-center text-sm text-muted-foreground">
            <MessageCircle className="mx-auto mb-4 h-10 w-10 text-muted-foreground/60" />
            <p>No reviews yet. Be the first to share your thoughts!</p>
          </div>
        ) : (
          sortedComments.map((comment) => (
            <div key={comment.id} className="group flex items-start gap-3 py-4 first:pt-0 last:pb-0">
              <div className="flex-shrink-0 w-9 h-9 rounded-full overflow-hidden bg-primary/10">
                <Image
                  width={36}
                  height={36}
                  src={getProfileImageUrl(comment.user.profileImage)}
                  alt={comment.user.user_name || "User"}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  {comment.user.user_name ? (
                    <Link
                      href={`/users/${comment.user.user_name}`}
                      className="text-sm font-semibold text-foreground truncate max-w-[220px] hover:text-primary hover:underline transition-colors"
                    >
                      @{comment.user.user_name}
                    </Link>
                  ) : (
                    <span className="text-sm font-semibold text-foreground truncate max-w-[220px]">
                      @{comment.user.email?.split("@")[0] || "anonymous"}
                    </span>
                  )}
                  {comment.createdAt && (
                    <span className="text-xs text-muted-foreground shrink-0" suppressHydrationWarning>
                      {getRelativeTime(comment.createdAt)}
                    </span>
                  )}
                  {comment.verifiedPurchase && (
                    <span className="inline-flex items-center gap-1 text-[10px] font-medium text-status-success bg-status-success/10 px-1.5 py-0.5 rounded-full shrink-0">
                      <CheckCircle className="w-3 h-3" /> Verified Buyer
                    </span>
                  )}
                </div>
                <p className="mt-0.5 text-sm sm:text-[15px] leading-relaxed text-foreground/90">
                  {comment.comment}
                </p>
                {activeUser?.id === comment.user.id && (
                  <div className="mt-1.5">
                    <button
                      onClick={() =>
                        handleEditComment(comment?.id, comment?.comment)
                      }
                      className="inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground hover:text-foreground transition-colors"
                    >
                      <Edit className="h-3 w-3" /> Edit
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {comments.length < total && (
        <div className="mt-6 flex justify-center">
          <button
            onClick={handleShowMore}
            disabled={loadingMore}
            className="flex items-center gap-2 rounded-full border border-border px-5 py-2 text-sm font-semibold text-foreground hover:bg-secondary transition-colors disabled:opacity-50"
          >
            {loadingMore && <Loader2 className="h-4 w-4 animate-spin" />}
            Show more reviews ({total - comments.length} left)
          </button>
        </div>
      )}
    </div>
  );
};

export default ProductCommentsSection;
