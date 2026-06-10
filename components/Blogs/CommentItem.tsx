"use client";

import { useState } from "react";
import { User as UserIcon, Send, X, Heart, MoreVertical, Edit2, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { useUser } from "@/app/context/UserContext";
import { useRedirectToSignIn } from "@/app/utils/redirectToSignIn";

interface CommentItemProps {
  comment: any;
  blogId: string;
  onReplyAdded: () => void;
  onDelete?: (id: string, countDeleted?: number) => void;
  onCountChange?: (delta: number) => void;
}

export const CommentItem = ({ comment, blogId, onReplyAdded, onDelete, onCountChange }: CommentItemProps) => {
  const { user } = useUser();
  const redirectToSignIn = useRedirectToSignIn();
  
  const [showReplyForm, setShowReplyForm] = useState(false);
  const [replyText, setReplyText] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [replies, setReplies] = useState<any[]>([]);
  const [showReplies, setShowReplies] = useState(false);
  const [loadingReplies, setLoadingReplies] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editContent, setEditContent] = useState(comment.content);
  const [isUpdating, setIsUpdating] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);

  const initialLikes = comment.likeCount || 0;
  const isInitiallyLiked = comment.isLikedByCurrentUser || false;

  const [likesCount, setLikesCount] = useState(initialLikes);
  const [isLiked, setIsLiked] = useState(isInitiallyLiked);
  const [isLiking, setIsLiking] = useState(false);

  const author = comment.user || {};
  const displayName = author?.user_name || author?.email?.split("@")[0] || "Anonymous";
  
  // Backend resolves profileImage to an absolute URL string (or null)
  const avatar = author?.profileImage || null;

  // Logged-in user's avatar (from auth context, may still be object form)
  let loggedInAvatar = (user as any)?.externalProfileImage || null;
  if (!loggedInAvatar && (user as any)?.profileImage) {
    const pImage = (user as any).profileImage;
    if (typeof pImage === 'string') {
      loggedInAvatar = pImage.startsWith('http') ? pImage : `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}${pImage}`;
    } else if (typeof pImage === 'object' && pImage.url) {
      loggedInAvatar = pImage.url.startsWith('http') ? pImage.url : `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}${pImage.url}`;
    }
  }

  const fetchReplies = async () => {
    try {
      setLoadingReplies(true);
      // Fetching replies. Payload CMS handles this securely based on endpoints.
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/blog-comments?where[parentComment][equals]=${comment.id}&where[status][equals]=approved&sort=createdAt&depth=2`,
        {
          method: "GET",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
        }
      );
      if (res.ok) {
        const data = await res.json();
        setReplies(data.docs || []);
        setShowReplies(true);
      }
    } catch (error) {
      console.error("Error fetching replies:", error);
    } finally {
      setLoadingReplies(false);
    }
  };

  const resolvedReplies = replies;

  const handleToggleReplies = () => {
    if (showReplies) {
      setShowReplies(false);
    } else {
      fetchReplies();
    }
  };

  const handleToggleReplyForm = () => {
    if (!user) {
      
      redirectToSignIn();
      return;
    }
    setShowReplyForm(!showReplyForm);
  };

  const handleSubmitReply = async () => {
    if (!replyText.trim()) return;

    setIsSubmitting(true);
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/blog-comments`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
          body: JSON.stringify({
            blog: blogId,
            content: replyText,
            parentComment: comment.id,
            // status set by backend defaultValue
          }),
        }
      );
      
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to post reply");
      
      setReplyText("");
      setShowReplyForm(false);
      comment.replyCount = (comment.replyCount || 0) + 1;
      if (onCountChange) onCountChange(1);
      
      fetchReplies();
    } catch (error) {
      console.error(error);
      toast.error("Something went wrong");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteClick = () => {
    setShowMenu(false);
    setShowDeleteConfirm(true);
  };

  const executeDelete = async () => {
    setIsDeleting(true);
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/blog-comments/${comment.id}`,
        {
          method: "DELETE",
          credentials: "include",
        }
      );

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to delete comment");
      }

      if (onDelete) {
        onDelete(comment.id, 1 + (comment.replyCount || 0));
      } else {
        onReplyAdded();
      }
    } catch (error) {
      console.error(error);
      toast.error("Failed to delete comment");
    } finally {
      setIsDeleting(false);
      setShowDeleteConfirm(false);
    }
  };

  const handleUpdate = async () => {
    if (!editContent.trim()) return;

    setIsUpdating(true);
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/blog-comments/${comment.id}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
          body: JSON.stringify({
            content: editContent,
          }),
        }
      );

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to update comment");
      }

      setIsEditing(false);
      comment.content = editContent;
      comment.isEdited = true;
    } catch (error) {
      console.error(error);
      toast.error("Failed to update comment");
    } finally {
      setIsUpdating(false);
    }
  };

  const handleToggleLike = async () => {
    if (!user) {
      
      redirectToSignIn();
      return;
    }

    if (isLiking) return;

    const prevLiked = isLiked;
    const prevCount = likesCount;

    setIsLiked(!prevLiked);
    setLikesCount(prevCount + (!prevLiked ? 1 : -1));
    setIsLiking(true);

    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/blog-comments/likes/${comment.id}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
        }
      );

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to like");

      setLikesCount(data.likeCount);
      setIsLiked(data.isLikeUpdated);
    } catch (error) {
      console.error(error);
      setIsLiked(prevLiked);
      setLikesCount(prevCount);
      toast.error("Failed to update like");
    } finally {
      setIsLiking(false);
    }
  };

  return (
    <div className="flex gap-3 my-4">
      <div className="flex h-8 w-8 md:h-10 md:w-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-primary/90">
        {avatar ? (
          <img
            alt={displayName}
            src={avatar}
            className="h-full w-full object-cover"
          />
        ) : (
          <UserIcon className="h-4 w-4 md:h-5 md:w-5 text-primary-foreground" />
        )}
      </div>
      
      <div className="flex-1">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm">
            <span className="font-semibold text-foreground first-letter:uppercase">{displayName}</span>
            <span className="text-xs text-muted-foreground">
              {comment.createdAt ? new Date(comment.createdAt).toLocaleDateString() : ""}
            </span>
            {comment.isEdited && (
              <span className="text-[10px] text-muted-foreground">(edited)</span>
            )}
          </div>
          
          {user && author && (user.id === author.id || (typeof author === 'string' && user.id === author)) && (
            <div className="relative">
              <button 
                onClick={() => setShowMenu(!showMenu)}
                className="text-muted-foreground hover:text-foreground transition p-1 rounded-full hover:bg-secondary"
              >
                <MoreVertical className="h-4 w-4" />
              </button>
              {showMenu && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setShowMenu(false)} />
                  <div className="absolute right-0 top-full mt-1 w-28 rounded-lg border border-border bg-background p-1 shadow-lg z-50">
                    <button
                      onClick={() => {
                        setIsEditing(true);
                        setShowMenu(false);
                      }}
                      className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-xs hover:bg-secondary transition text-foreground"
                    >
                      <Edit2 className="h-3 w-3" /> Edit
                    </button>
                    <button
                      onClick={handleDeleteClick}
                      className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-xs text-red-500 hover:bg-red-500/10 transition"
                    >
                      <Trash2 className="h-3 w-3" /> Delete
                    </button>
                  </div>
                </>
              )}
            </div>
          )}
        </div>
        
        {isEditing ? (
          <div className="mt-2 relative w-full">
            <textarea
              value={editContent}
              onChange={(e) => {
                e.target.style.height = 'auto';
                e.target.style.height = `${e.target.scrollHeight}px`;
                setEditContent(e.target.value);
              }}
              className="w-full resize-none rounded-lg border border-border/60 bg-background/80 p-3 pr-20 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 overflow-hidden min-h-[48px]"
              rows={1}
              maxLength={2000}
            />
            <div className="absolute right-2 bottom-2 flex gap-2">
              <button
                onClick={() => {
                  setIsEditing(false);
                  setEditContent(comment.content);
                }}
                className="rounded-lg border border-border bg-background p-1.5 hover:bg-border/20 transition text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
              <button
                onClick={handleUpdate}
                disabled={isUpdating || !editContent.trim()}
                className="rounded-lg bg-primary p-1.5 text-primary-foreground disabled:opacity-50 disabled:cursor-not-allowed transition hover:bg-primary/90"
              >
                <Send className="h-4 w-4" />
              </button>
            </div>
          </div>
        ) : (
          <p className="mt-1 text-sm text-foreground whitespace-pre-wrap">
            {comment.content && comment.content.length > 200 && !isExpanded
              ? `${comment.content.substring(0, 200)}...`
              : comment.content}
            {comment.content && comment.content.length > 200 && (
              <button
                onClick={() => setIsExpanded(!isExpanded)}
                className="ml-2 text-xs font-semibold text-primary hover:underline transition-colors"
              >
                {isExpanded ? "Read Less" : "Read More"}
              </button>
            )}
          </p>
        )}
        
        <div className="mt-2 flex items-center gap-4 text-sm text-muted-foreground">
          <button 
            onClick={handleToggleLike} 
            disabled={isLiking}
            className={`flex items-center gap-1 transition ${isLiked ? 'text-red-500' : 'hover:text-primary'}`}
          >
            <Heart className={`h-4 w-4 ${isLiked ? 'fill-current' : ''}`} /> 
            <span className="text-xs font-medium text-muted-foreground">
              {likesCount > 0 ? likesCount : ''}
            </span>
          </button>
          <button onClick={handleToggleReplyForm} className="font-semibold hover:text-primary transition">Reply</button>
        </div>

        {showReplyForm && (
          <div className="mt-3 relative w-full">
             <textarea
                value={replyText}
                onChange={(e) => {
                  e.target.style.height = 'auto';
                  e.target.style.height = `${e.target.scrollHeight}px`;
                  setReplyText(e.target.value);
                }}
                placeholder={`Reply to ${displayName}...`}
                rows={1}
                className="w-full resize-none rounded-lg border border-border/60 bg-background/80 p-3 pr-20 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 overflow-hidden min-h-[48px]"
                maxLength={2000}
              />
              <div className="absolute right-2 bottom-2 flex gap-2">
                <button
                  onClick={() => setShowReplyForm(false)}
                  className="rounded-lg border border-border bg-background p-1.5 hover:bg-border/20 transition text-foreground"
                >
                  <X className="h-4 w-4" />
                </button>
                <button
                  onClick={handleSubmitReply}
                  disabled={isSubmitting || !replyText.trim()}
                  className="rounded-lg bg-primary p-1.5 text-primary-foreground disabled:opacity-50 disabled:cursor-not-allowed transition hover:bg-primary/90"
                >
                  <Send className="h-4 w-4" />
                </button>
              </div>
          </div>
        )}

        {comment.replyCount > 0 && !showReplies && (
          <button onClick={handleToggleReplies} className="mt-2 flex items-center gap-2 text-sm font-semibold text-primary hover:underline">
            View {comment.replyCount} {comment.replyCount === 1 ? 'reply' : 'replies'}
          </button>
        )}

        {showReplies && (
          <div className="mt-3">
             <button onClick={() => setShowReplies(false)} className="mb-2 text-sm font-semibold text-primary hover:underline">
               Hide replies
             </button>
             {loadingReplies ? (
               <div className="text-sm text-muted-foreground">Loading replies...</div>
             ) : (
               <div className="space-y-2 border-l-2 border-border/40 pl-4 md:pl-6">
                 {resolvedReplies.map((reply) => (
                   <CommentItem 
                     key={reply.id} 
                     comment={reply} 
                     blogId={blogId} 
                     onReplyAdded={onReplyAdded} 
                     onCountChange={onCountChange}
                     onDelete={(id, countDeleted = 1) => {
                       setReplies((prev) => prev.filter((r) => r.id !== id));
                       comment.replyCount = Math.max(0, (comment.replyCount || 1) - 1);
                       if (onCountChange) onCountChange(-countDeleted);
                     }}
                   />
                 ))}
               </div>
             )}
          </div>
        )}
      </div>

      {/* Custom Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-xl border border-border bg-background p-6 shadow-2xl">
            <h3 className="text-lg font-semibold text-foreground">Delete Comment</h3>
            <p className="mt-2 text-sm text-muted-foreground">
              Are you sure you want to delete this comment? This action cannot be undone.
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                onClick={() => setShowDeleteConfirm(false)}
                disabled={isDeleting}
                className="rounded-lg px-4 py-2 text-sm font-medium text-foreground hover:bg-secondary transition disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={executeDelete}
                disabled={isDeleting}
                className="rounded-lg bg-red-500 px-4 py-2 text-sm font-medium text-white hover:bg-red-600 transition disabled:opacity-50"
              >
                {isDeleting ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
