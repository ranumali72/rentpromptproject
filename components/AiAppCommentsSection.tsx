"use client";

import { useEffect, useState, useRef } from "react";
import { toast } from "sonner";
import {
  MessageCircle,
  Plus,
  X,
  Send,
  Edit,
} from "lucide-react";
import { Skeleton } from "./ui/skeleton";
import Image from "next/image";
import type { User as PayloadUser } from "@/server/payload-types";
import { useRedirectToSignIn } from "@/app/utils/redirectToSignIn";
import { useUser } from "@/app/context/UserContext";
import { getProfileImageUrl } from "@/lib/utils";

interface Comment {
  id?: string;
  user?: {
    id?: string;
    user_name?: string;
    email?: string;
    profileImage?: {
      url?: string;
    } | null;
  } | null;
  comments?: string;
  comment?: string;
  createdAt?: string;
}

interface AiAppCommentsSectionProps {
  rappId: string;
  user: PayloadUser | null;
  reviewsContent: string;
  reviewsArray: any[];
}

const AiAppCommentsSection = ({
  rappId,
  user,
  reviewsContent,
  reviewsArray,
}: AiAppCommentsSectionProps) => {
  const { user: contextUser } = useUser();
  const activeUser = contextUser || user;
  const redirectToSignIn = useRedirectToSignIn();
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState("");
  const [showCommentForm, setShowCommentForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editingCommentId, setEditingCommentId] = useState<string | null>(null);
  const [isLoadingComments, setIsLoadingComments] = useState(false);
  const [hasLoadedComments, setHasLoadedComments] = useState(false);
  const sectionRef = useRef<HTMLDivElement>(null);

  const mappedReviews = Array.isArray(reviewsArray)
    ? reviewsArray.map((review) => ({
        id: review.id,
        user: review.user ?? null,
        comment: review.comment ?? review.review ?? "",
        rating: review.rating ?? null,
        createdAt: review.createdAt ?? review.updatedAt ?? null,
      }))
    : [];

  const fetchComments = async () => {
    try {
      setIsLoadingComments(true);
      // No credentials: the comment list is public and identical for every
      // viewer (the backend never reads the session here), so sending the
      // cookie only made the request slower and uncacheable for signed-in users.
      // No Content-Type either: a body-less GET doesn't need one, and it forced
      // a CORS preflight before every request.
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/rapps/comment/${rappId}`,
        {
          method: "GET",
        }
      );

      if (!res.ok) {
        console.error("Failed to fetch comments", await res.text());
        return;
      }

      const data = await res.json();
      if (data?.success) {
        setComments(Array.isArray(data.comments) ? data.comments : []);
      }
    } catch (error) {
      console.error("Error fetching comments:", error);
    } finally {
      setIsLoadingComments(false);
    }
  };

  // Lazy load comments when section becomes visible
  useEffect(() => {
    if (hasLoadedComments || !rappId) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && !hasLoadedComments) {
          setIsLoadingComments(true);
          fetchComments();
          setHasLoadedComments(true);
        }
      },
      { threshold: 0.1, rootMargin: "100px" } // Start loading 100px before visible
    );

    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }

    return () => {
      if (sectionRef.current) {
        observer.unobserve(sectionRef.current);
      }
    };
  }, [rappId, hasLoadedComments]);

  const handleToggleForm = () => {
    if (!activeUser?.id) {
      toast.error("Please log in to add a review");
      redirectToSignIn();
      return;
    }
    if (showCommentForm) {
      setShowCommentForm(false);
      setNewComment("");
      setIsEditing(false);
      setEditingCommentId(null);
      return;
    }
    setShowCommentForm(true);
  };

  const handleSubmit = async () => {
    if (!newComment.trim()) {
      toast.error("Please enter a comment");
      return;
    }

    setLoading(true);
    const payload = { comments: newComment };
    const url = editingCommentId
      ? `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/rapps/comment/${rappId}/${editingCommentId}`
      : `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/rapps/comment/${rappId}`;
    const method = editingCommentId ? "PATCH" : "POST";

    try {
      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok || !data?.success) {
        toast.error(data?.error || "Failed to save review");
        return;
      }

      toast.success(editingCommentId ? "Review updated" : "Review added");
      setNewComment("");
      setShowCommentForm(false);
      setIsEditing(false);
      setEditingCommentId(null);
      fetchComments();
    } catch (error) {
      console.error("Error submitting comment:", error);
      toast.error("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (comment: Comment) => {
    if (!comment?.id) return;
    setNewComment(comment.comment ?? comment.comments ?? "");
    setIsEditing(true);
    setEditingCommentId(comment.id);
    setShowCommentForm(true);
  };

  const handleCancel = () => {
    setNewComment("");
    setIsEditing(false);
    setEditingCommentId(null);
    setShowCommentForm(false);
  };

  const combinedComments = [
    ...mappedReviews.filter((review) => review.comment),
    ...comments,
  ];

  const hasComments = combinedComments.length > 0;

  return (
    <div id="comments" ref={sectionRef} className="scroll-mt-24 mx-4 rounded-xl border-2 border-border bg-card/80 p-4 sm:p-6 shadow-lg md:mx-0 md:border md:border-border/60">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <MessageCircle className="h-6 w-6 text-primary" />
          <h2 className="text-2xl font-semibold text-foreground">
            <span className="md:hidden">Reviews</span>
            <span className="hidden md:inline">Reviews &amp; Comments</span>
          </h2>
        </div>
        <button
          onClick={handleToggleForm}
          className="inline-flex items-center justify-center flex-shrink-0 rounded-full h-8 w-8 min-h-[2rem] min-w-[2rem] p-0 md:gap-2 md:rounded-lg md:h-auto md:w-auto md:min-h-0 md:min-w-0 bg-primary md:px-4 md:py-2 text-s font-medium text-primary-foreground transition hover:bg-primary/90 md:text-sm md:font-semibold"
        >
          {showCommentForm ? (
            <>
              <X className="h-4 w-4" />
              <span className="hidden md:inline">Close</span>
            </>
          ) : (
            <>
              <Plus className="h-4 w-4" />
              <span className="hidden md:inline">Add Review</span>
            </>
          )}
        </button>
      </div>

      {showCommentForm && (
        <div className="mt-6 rounded-xl border-2 border-border bg-background/60 p-4 md:border md:border-border/50">
          <div className="flex gap-3">
            <div className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-full bg-primary/90">
              <Image
                src={getProfileImageUrl((activeUser as any)?.profileImage)}
                alt={activeUser?.user_name || "Your Profile"}
                width={40}
                height={40}
                className="h-full w-full object-cover"
              />
            </div>
            <div className="flex-1">
              <textarea
                value={newComment}
                onChange={(event) => setNewComment(event.target.value)}
                rows={4}
                placeholder="Share your feedback about this app..."
                className="w-full resize-none rounded-lg border border-border/60 bg-background/80 p-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
              />
              <div className="mt-3 flex gap-2">
                <button
                  onClick={handleSubmit}
                  disabled={loading}
                  className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <Send className="h-4 w-4" />
                  {loading ? "Saving..." : isEditing ? "Update Review" : "Post Review"}
                </button>
                {isEditing && (
                  <button
                    onClick={handleCancel}
                    className="rounded-lg border border-border/60 px-4 py-2 text-sm font-semibold text-muted-foreground transition hover:bg-border/20"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="mt-8 space-y-4">
        {isLoadingComments ? (
          // Enhanced skeleton loader - matches app cards visibility
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="animate-pulse flex gap-3 rounded-xl border-2 border-border bg-background/40 p-4">
                <div className="h-10 w-10 rounded-full border-2 border-border bg-background/40 flex-shrink-0" />
                <div className="flex-1 space-y-3">
                  <div className="space-y-2">
                    <div className="h-4 w-32 rounded-lg border-2 border-border bg-background/40 px-2 py-1" />
                    <div className="h-3 w-24 rounded-lg border-2 border-border bg-background/40 px-2 py-1" />
                  </div>
                  <div className="space-y-2">
                    <div className="h-4 w-full rounded-lg border-2 border-border bg-background/40 px-2 py-1" />
                    <div className="h-4 w-11/12 rounded-lg border-2 border-border bg-background/40 px-2 py-1" />
                    <div className="h-4 w-4/5 rounded-lg border-2 border-border bg-background/40 px-2 py-1" />
                  </div>
                  <div className="h-3 w-28 rounded-lg border-2 border-border bg-background/40 px-2 py-1" />
                </div>
              </div>
            ))}
          </div>
        ) : hasComments ? (
          combinedComments.map((item, index) => {
            const author = item.user ?? {};
            const displayName =
              author?.user_name ||
              author?.email?.split("@")[0] ||
              "Anonymous";
            const avatar = getProfileImageUrl(author?.profileImage);
            const commentText =
              ("comment" in item && item.comment) ||
              ("comments" in item && (item as Comment).comments) ||
              "";

            return (
              <div
                key={item.id ?? `comment-${index}`}
                className="flex gap-3 rounded-xl border-2 border-border bg-background/60 p-4 md:border md:border-border/50"
              >
                <div className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-full bg-primary/90">
                  <Image
                    src={avatar}
                    alt={displayName}
                    width={40}    // typical avatar size
                    height={40}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between text-sm">
                    <div className="font-semibold text-foreground first-letter:uppercase">
                      {displayName}
                    </div>
                    {author?.id && author.id === activeUser?.id && item.id && (
                      <button
                        onClick={() => handleEdit(item)}
                        className="inline-flex items-center gap-1 rounded-full border border-border/50 px-3 py-1 text-xs text-muted-foreground transition hover:border-primary hover:text-primary"
                      >
                        <Edit className="h-3 w-3" />
                        Edit
                      </button>
                    )}
                  </div>
                  <p className="mt-2 text-sm text-muted-foreground whitespace-pre-wrap">
                    {commentText || "No details provided."}
                  </p>
                </div>
              </div>
            );
          })
        ) : (
          <div className="rounded-xl border-2 border-dashed border-border bg-background/40 py-10 text-center text-sm text-muted-foreground md:border md:border-dashed md:border-border/60">
            <MessageCircle className="mx-auto mb-4 h-10 w-10 text-muted-foreground/60" />
            <p>{reviewsContent || "No reviews yet."}</p>
            <p>Be the first to share your experience.</p>
          </div>
        )}
      </div>

      {!activeUser && (
        <p className="mt-6 text-center text-sm text-muted-foreground">
          Please log in to add your review and join the discussion.
        </p>
      )}
    </div>
  );
};

export default AiAppCommentsSection;
