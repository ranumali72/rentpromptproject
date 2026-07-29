"use client";

import { useState, useEffect } from "react";
import { toast } from "sonner";
import { MessageCircle, Send, Edit, Plus, X } from "lucide-react";
import { User as UserType } from "@/server/payload-types";
import Image from "next/image";
import { useRedirectToSignIn } from "@/app/utils/redirectToSignIn";
import { useUser } from "@/app/context/UserContext";
import { getProfileImageUrl } from "@/lib/utils";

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
      if (response.ok) {
        toast.success("Review added successfully!");
        setNewComment("");
        setShowCommentForm(false);
        fetchComments();
        onAddReview?.();
      } else {
        toast.error("Failed to add review");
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
      if (response.ok) {
        toast.success("Comment updated successfully!");
        setNewComment("");
        setIsEditing(false);
        setEditingComment(null);
        setShowCommentForm(false);
        fetchComments();
        onAddReview?.();
      } else {
        toast.error("Failed to update comment");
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
    <div className="bg-card rounded-lg border border-border p-6 shadow-lg hover:shadow-xl transition-shadow">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <MessageCircle className="h-6 w-6 text-primary" />
          <h2 className="text-xl font-bold text-foreground">Reviews</h2>
        </div>
        <div
          onClick={handleAddReviewClick}
          className="inline-flex items-center gap-2 rounded-lg rounded-[var(--radius)] bg-primary text-primary-foreground hover:bg-primary/90 px-2 sm:px-4 py-2 text-sm font-semibold text-primary-foreground transition hover:opacity-90 cursor-pointer"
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

      {/* Comments List */}
      <div className="space-y-4">
        {sortedComments.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <MessageCircle className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>No comments yet. Be the first to share your thoughts!</p>
          </div>
        ) : (
          sortedComments.map((comment, index) => (
            <div
              key={index}
              className="flex items-start gap-3 p-4 bg-accent/30 rounded-lg"
            >
              <div className="flex-shrink-0 w-10 h-10 sm:w-8 sm:h-8 bg-primary rounded-full flex items-center justify-center overflow-hidden">
                <Image
                  width={32}
                  height={32}
                  src={getProfileImageUrl(comment.user.profileImage)}
                  alt={comment.user.user_name || "User"}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center  items-center justify-between flex-wrap gap-1 mb-2">
                  <h4 className="font-semibold text-foreground">
                    {comment.user.user_name ||
                      comment.user.email?.split("@")[0] ||
                      "Anonymous"}
                  </h4>
                  {activeUser?.id === comment.user.id && (
                    <div className="flex gap-1">
                      <button
                        onClick={() =>
                          handleEditComment(comment?.id, comment?.comment)
                        }
                        className="p-1 text-muted-foreground hover:text-primary transition-colors"
                      >
                        <Edit className="h-3 w-3" />
                      </button>
                    </div>
                  )}
                </div>
                <p className="text-foreground">{comment.comment}</p>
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
