"use client";

import { useState, useEffect } from "react";
import { toast } from "sonner";
import { MessageCircle, Send, Edit, Plus, X, CheckCircle } from "lucide-react";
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
  const [showCommentForm, setShowCommentForm] = useState(false);
  const { user: contextUser } = useUser();
  const activeUser = contextUser || user;
  const redirectToSignIn = useRedirectToSignIn();

  const fetchComments = async () => {
    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/products/comment/${productId}`,
        {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
        }
      );

      const data = await response.json();
      if (data.success) {
        setComments(data.comments || []);
      }
    } catch (error) {
      console.error("Error fetching comments:", error);
    }
  };

  useEffect(() => {
    fetchComments();
  }, [productId]);

  const sortedComments = [...comments].sort((a, b) => {
    if (activeUser?.id) {
      if (a.user.id === activeUser.id && b.user.id !== activeUser.id) return -1;
      if (a.user.id !== activeUser.id && b.user.id === activeUser.id) return 1;
    }
    return 0;
  });
  const handleAddComment = async () => {
    if (!activeUser?.id) {
      toast.error("Please log in to add a comment");
      redirectToSignIn();

      return;
    }

    if (!newComment.trim()) {
      toast.error("Please enter a comment");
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
        setShowCommentForm(false);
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

  const handleAddReviewClick = () => {
    if (!activeUser) {
      toast.error("Please log in to add a review");
      redirectToSignIn();

      return;
    }
    setShowCommentForm(!showCommentForm);
  };

  const handleEditComment = (commentId: string, commentText: string) => {
    setNewComment(commentText);
    setIsEditing(true);
    setEditingComment(commentId);
    setShowCommentForm(true);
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
        toast.success("Comment updated successfully!");
        setNewComment("");
        setIsEditing(false);
        setEditingComment(null);
        setShowCommentForm(false);
        fetchComments();
        onAddReview?.();
      } else {
        toast.error(responseData?.error || "Failed to update comment");
      }
    } catch (error) {
      console.error("Error updating comment:", error);
      toast.error("Failed to update comment");
    } finally {
      setLoading(false);
    }
  };

  const handleCancelEdit = () => {
    setNewComment("");
    setIsEditing(false);
    setEditingComment(null);
    setShowCommentForm(false);
  };

  return (
    // text-left pinned explicitly: this section gets embedded inside the
    // ebook PDP's `text-center` hero wrapper, and text-align inherits — without
    // this every review reads centered instead of left-aligned next to its avatar.
    <div className="bg-card rounded-lg border border-border p-6 shadow-lg hover:shadow-xl transition-shadow text-left">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <MessageCircle className="h-6 w-6 text-primary" />
          <h2 className="text-xl font-bold text-foreground">
            Reviews
            {comments.length > 0 && (
              <span className="ml-1.5 text-muted-foreground font-medium">({comments.length})</span>
            )}
          </h2>
        </div>
        <div
          onClick={handleAddReviewClick}
          className="inline-flex items-center gap-2 rounded-full bg-primary text-primary-foreground hover:bg-primary/90 px-3 sm:px-4 py-2 text-sm font-semibold transition hover:opacity-90 cursor-pointer"
        >
          {showCommentForm ? (
            <>
              <X className="h-4 w-4" />
              <span className="hidden sm:inline cursor-pointer">Close</span>
            </>
          ) : (
            <>
              <Plus className="h-4 w-4" />
              <span className="hidden sm:inline cursor-pointer">
                Add Reviews
              </span>
            </>
          )}
        </div>
      </div>

      {/* Add Comment Form */}
      {activeUser && showCommentForm && (
        <div className="mb-6 p-4 bg-accent/50 rounded-lg">
          <div className="flex gap-2 sm:gap-3">
            <div className="flex-shrink-0 w-8 h-8 bg-primary rounded-full flex items-center justify-center overflow-hidden">
              <Image
                width={32}
                height={32}
                src={getProfileImageUrl((activeUser as any)?.profileImage)}
                alt={activeUser?.user_name || "Your Profile"}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="flex-1">
              <textarea
                value={newComment}
                // onChange={(e) => setNewComment(e.target.value)}
                onChange={(e) => {
                  const input = e.target.value;

                  // Calculate current word count
                  // const words = input.trim().split(/\s+/).filter(Boolean);

                  // Limit to 1000 words
                  if (input.length <= 1000) {
                    setNewComment(input);
                  } else {
                    if (newComment.length === 1000) {
                      toast.error("You can only write up to 1000 characters.");
                    }
                  }
                }}
                placeholder="Share your thoughts about this product..."
                className="w-full p-3 bg-background border border-border rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-primary text-foreground"
                rows={3}
              />
              <span
                className={`text-[10px] mt-1 mr-1 block text-right ${
                  newComment.length > 900
                    ? "text-red-500"
                    : "text-muted-foreground"
                }`}
              >
                {newComment.length}/1000
              </span>

              <div className="flex items-center gap-2 ">
                <button
                  onClick={isEditing ? handleUpdateComment : handleAddComment}
                  disabled={loading || !newComment.trim()}
                  className="flex items-center gap-2 px-5 py-2.5 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-semibold whitespace-nowrap"
                >
                  <Send className="h-4 w-4" />
                  {loading ? "Posting..." : isEditing ? "Update" : "Submit"}
                </button>
                {isEditing && (
                  <button
                    onClick={handleCancelEdit}
                    className="whitespace-nowrap px-5 py-2.5 bg-muted text-muted-foreground rounded-lg hover:bg-muted/80 transition-colors"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Comments List — YouTube-style comment layout: bold @handle + relative
          time on the top line, comment text tightly grouped right below it,
          actions underneath. No like/dislike counts — userComment (see
          productComments.ts) doesn't track reactions, so that's left out
          rather than faked. createdAt is null for comments posted before
          that field existed, so the time badge just omits itself for those. */}
      <div className="divide-y divide-border">
        {sortedComments.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <MessageCircle className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>No comments yet. Be the first to share your thoughts!</p>
          </div>
        ) : (
          sortedComments.map((comment, index) => (
            <div key={index} className="group flex items-start gap-3 py-4 first:pt-0 last:pb-0">
              <div className="flex-shrink-0 w-9 h-9 rounded-full overflow-hidden bg-primary/10 ring-1 ring-border">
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

      {!activeUser && (
        <div className="text-center py-4 text-muted-foreground">
          <p>Please log in to add comments and reviews</p>
        </div>
      )}
    </div>
  );
};

export default ProductCommentsSection;
