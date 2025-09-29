"use client";
import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { toast } from "sonner";
import { Edit2, Trash2 } from "lucide-react";
import { motion } from "framer-motion";
import { Modal, ModalBody, ModalContent } from "@/components/ui/animated-modal";

export function AnimatedModelProduct({ user, productId }) {
  const [comments, setComments] = useState("");
  const [userComments, setUserComments] = useState<any[]>([]);
  const [expandedComments, setExpandedComments] = useState(new Set());

  const [editingCommentId, setEditingCommentId] = useState<string | null>(null);
  const [editText, setEditText] = useState("");
  const [deleteCommentId, setDeleteCommentId] = useState<string | null>(null);

  // 🔄 loading states
  const [adding, setAdding] = useState(false);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [loadingComments, setLoadingComments] = useState(true);

  const fetchComments = async () => {
    setLoadingComments(true);
    try {
      const result = await fetch(
        `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/products/comment/${productId}`,
        {
          method: "GET",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
        }
      );
      const data = await result.json();
      if (data.success) {
        setUserComments(data.comments);
      } else {
        toast.error(data.error || "Failed to load comments.");
      }
    } catch {
      toast.error("Something went wrong while fetching comments.");
    } finally {
      setLoadingComments(false);
    }
  };

  const handleAddComment = async () => {
    if (!comments.trim()) return;
    setAdding(true);
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/products/comment/${productId}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({ comment: comments }),
        }
      );
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to add comment.");
      }
      toast.success("Comment added successfully!");
      setComments("");
      fetchComments();
    } catch (err: any) {
      toast.error(err.message || "Failed to add comment.");
    } finally {
      setAdding(false);
    }
  };

  const handleSaveEdit = async (id: string) => {
    setSavingId(id);
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/products/comment/${productId}/${id}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({ comment: editText }),
        }
      );
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to update comment.");
      }
      toast.success("Comment updated!");
      setEditingCommentId(null);
      fetchComments();
    } catch (err: any) {
      toast.error(err.message || "Failed to update comment.");
    } finally {
      setSavingId(null);
    }
  };

  const handleDelete = async (id: string) => {
    setDeletingId(id);
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/products/comment/${productId}/${id}`,
        {
          method: "DELETE",
          credentials: "include",
        }
      );
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to delete comment.");
      }
      toast.success("Comment deleted!");
      setDeleteCommentId(null);
      fetchComments();
    } catch (err: any) {
      toast.error(err.message || "Failed to delete comment.");
    } finally {
      setDeletingId(null);
    }
  };

  useEffect(() => {
    fetchComments();
  }, []);

  const toggleExpanded = (commentId: string) => {
    setExpandedComments((prev) => {
      const newSet = new Set(prev);
      newSet.has(commentId) ? newSet.delete(commentId) : newSet.add(commentId);
      return newSet;
    });
  };

  return (
    <>
      <div className="flex flex-col mt-16 mb-4 px-4">
        <div className="flex items-center justify-between text-lg px-2">
          <h2 className="text-lg text-card-foreground">Reviews</h2>
          <span className="text-lg text-card-foreground"> Comments </span>
        </div>
        <div className="border-t-2 border-border my-2"></div>
        <div className="flex items-center justify-between">

          <Modal>
            <span
              onClick={handleReviewClick}
              className="text-center transition duration-500 w-full"
            >
              <span className="flex gap-1">
                <motion.div
                  animate={{
                    height: isOpen ? 220 : 52,
                  }}
                  className={cn(
                    "items-center justify-between overflow-hidden rounded-lg bg-card text-card-foreground p-2 card-border-enhanced shadow-lg",
                    "w-full"
                  )}
                  transition={{
                    type: "spring",
                    duration: 0.6,
                  }}
                  onClick={handleOpenSettings}
                >
                  <div className="h-full">
                    <div className="flex h-full flex-col justify-between gap-2 transition-all duration-300">
                      <div className="group flex items-center justify-between gap-2 transition-all duration-300 cursor-pointer">
                        {isOpen ? (
                          <div className="flex gap-2 items-center">
                            <button
                              className="flex gap-2 p-2 font-medium text-card-foreground text-sm transition-all group-hover:text-card-foreground"
                              onClick={() => setIsOpen(false)}
                            >
                              Add Review
                            </button>
                          </div>
                        ) : (
                          <div className="flex gap-2 items-center">
                            <button
                              className="flex gap-2 p-2 font-medium text-card-foreground text-sm transition-all group-hover:text-card-foreground"
                              onClick={() => setIsOpen(true)}
                            >
                              Add Review
                            </button>
                          </div>
                        )}
                      </div>
                      <motion.div
                        animate={{ opacity: 1, filter: "blur(0px)" }}
                        className="flex h-full flex-col justify-between gap-4"
                        initial={{ opacity: 0, filter: "blur(4px)" }}
                        transition={{ duration: 1.2, type: "spring" }}
                      >
                        <textarea
                          value={comments}
                          onChange={(e) => setComments(e.target.value)}
                          onClick={(e) => e.stopPropagation()}
                          className="rounded-[6px] h-28 bg-secondary px-2 mx-2 py-[6px] text-sm text-muted-foreground placeholder:text-card-foreground card-border"
                          placeholder="Add a new comment"
                        />
                        <div className="flex justify-end">
                          <button
                            className="rounded-lg bg-primary px-2 py-1 font-medium text-primary-foreground hover:bg-secondary transition-colors"
                            onClick={() => handleAddComment()}
                            type="submit"
                          >
                            Comment
                          </button>
                        </div>
                      </motion.div>
                    </div>
                  </div>
                </motion.div>
              </span>
            </span>

            {isReviewOpen && (
              <ModalBody className="bg-indigo-800">
                <ModalContent>
                  <div className="flex flex-col mt-4">
                    {userComments.map((commentData) =>
                      commentData.user.id === user?.id ? (
                        <button
                          key={commentData.id}
                          onClick={() => handleEditClick(commentData)}
                          className="text-white underline text-end mb-2"
                        >
                          Edit Comment
                        </button>
                      ) : null
                    )}
                  </div>
                  <>
                    <div className="w-full mt-2">
                      <h2 className="text-xl font-semibold mb-4">
                        {isEditing
                          ? "Edit Your Comment Here..."
                          : "Comment Here..."}
                      </h2>
                      <textarea
                        value={comments}
                        onChange={(e) => setComments(e.target.value)}
                        onInput={(e) => {
                          const target = e.target as HTMLTextAreaElement;
                          target.style.height = "auto";
                          target.style.height = `${target.scrollHeight}px`;
                        }}
                        placeholder="Write your comment here..."
                        className="w-full max-h-40 h-32 p-2 border bg-indigo-700 rounded mb-4 outline-none text-white resize-none overflow-y-auto"
                      />
                    </div>
                    <button
                      onClick={handleAddComment}
                      disabled={loading}
                      className="bg-black/30 text-white dark:bg-white dark:text-black text-sm px-2 py-1 rounded-md border border-black/30 w-28"
                    >
                      {loading
                        ? isEditing
                          ? "Editing..."
                          : "Commenting..."
                        : isEditing
                          ? "Save"
                          : "Comment"}
                    </button>
                  </>
                </ModalContent>
              </ModalBody>
            )}
          </Modal>
        </div>
      </div>

      {/* Comments List */}
      <div className="md:px-4 mt-3 md:mt-6">
        {loadingComments ? (
          // Skeletons
          <div className="space-y-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="animate-pulse bg-indigo-900/30 h-16 rounded-lg" />
            ))}
          </div>
        ) : userComments.length > 0 ? (
          userComments.map((commentData) => (
            <div
              key={commentData.id}
              className="flex flex-col mb-4 p-2 md:p-4 bg-black/30 rounded-lg"
            >
              <div className="flex items-center gap-2 mb-2">
                <Image
                  src={
                    commentData?.user?.profileImage?.url ||
                    "https://t4.ftcdn.net/jpg/02/29/75/83/360_F_229758328_7x8jwCwjtBMmC6rgFzLFhZoEpLobB6L8.jpg"
                  }
                  alt={`${commentData.user.user_name}'s profile`}
                  className="w-10 h-10 rounded-full border-2 border-indigo-600"
                  width="40"
                  height="40"
                />
                <Link
                  href={`/users/${commentData.user.user_name}`}
                  className="text-white font-semibold"
                >
                  {commentData.user.user_name}
                </Link>

                {/* Edit/Delete Icons for own comment */}
                {commentData.user.id === user?.id && (
                  <div className="ml-auto flex gap-2">
                    <button
                      onClick={() => {
                        setEditingCommentId(commentData.id);
                        setEditText(commentData.comment);
                      }}
                    >
                      <Edit2 size={16} className="text-indigo-400" />
                    </button>
                    <button onClick={() => setDeleteCommentId(commentData.id)}>
                      <Trash2 size={16} className="text-red-400" />
                    </button>
                  </div>
                )}
              </div>

              {/* If editing */}
              {editingCommentId === commentData.id ? (
                <div className="flex flex-col gap-2">
                  <textarea
                    value={editText}
                    onChange={(e) => setEditText(e.target.value)}
                    className="w-full rounded-md bg-indigo-800 text-white px-2 py-1"
                  />
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleSaveEdit(commentData.id)}
                      disabled={savingId === commentData.id}
                      className="px-2 py-1 rounded bg-green-600 text-white flex items-center gap-2 disabled:opacity-50"
                    >
                      Save
                      {savingId === commentData.id && (
                        <span className="animate-spin border-2 border-white border-t-transparent rounded-full w-4 h-4" />
                      )}
                    </button>
                    <button
                      onClick={() => setEditingCommentId(null)}
                      className="px-2 py-1 rounded bg-gray-600 text-white"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <p className="text-indigo-200 text-sm italic break-words">
                    {expandedComments.has(commentData?.id)
                      ? commentData?.comment
                      : `${commentData?.comment?.slice(0, 500)}`}
                  </p>
                  {commentData?.comment?.length > 500 && (
                    <button
                      onClick={() => toggleExpanded(commentData.id)}
                      className="text-blue-400 text-sm mt-1"
                    >
                      {expandedComments.has(commentData.id)
                        ? "Show Less"
                        : "Show More"}
                    </button>
                  )}
                </>
              )}
            </div>
          ))
        ) : (
          <div className="text-center text-card-foreground font-semibold">
            No comments yet.
          </div>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      {deleteCommentId && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/60 z-50">
          <div className="bg-indigo-800 p-6 rounded-lg shadow-lg">
            <h3 className="text-white text-lg mb-4">
              Are you sure you want to delete this comment?
            </h3>
            <div className="flex justify-end gap-2">
              <button
                onClick={() => handleDelete(deleteCommentId)}
                disabled={deletingId === deleteCommentId}
                className="px-3 py-1 bg-red-600 text-white rounded flex items-center gap-2 disabled:opacity-50"
              >
                {deletingId === deleteCommentId ? (
                  <>
                    Deleting
                    <span className="animate-spin border-2 border-white border-t-transparent rounded-full w-4 h-4" />
                  </>
                ) : (
                  "Yes, Delete"
                )}
              </button>
              <button
                onClick={() => setDeleteCommentId(null)}
                disabled={deletingId === deleteCommentId}
                className="px-3 py-1 bg-gray-600 text-white rounded"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
