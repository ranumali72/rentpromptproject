"use client";
import React, { useEffect, useState } from "react";
import {
  Modal,
  ModalBody,
  ModalContent,
  ModalFooter,
  ModalTrigger,
} from "./ui/animated-modal";
import { motion } from "framer-motion";
import Image from "next/image";
import { toast } from "sonner";
import Link from "next/link";
import { Plus } from "lucide-react";
export function AnimatedModalDemo({ user, rappId, rapp }) {
  const [comments, setComments] = useState("");
  const [userComments, setUserComments] = useState([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [loading, setLoading] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [expandedComments, setExpandedComments] = useState(new Set());
  const [isReviewOpen, setIsReviewOpen] = useState(false);

  const toggleExpanded = (commentId) => {
    setExpandedComments((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(commentId)) {
        newSet.delete(commentId);
      } else {
        newSet.add(commentId);
      }
      return newSet;
    });
  };

  const handleReviewClick = () => {
    setIsReviewOpen(true);
    setIsEditing(false);
  };

  const [error, setError] = useState("");

  const handleAddComment = async () => {
    if (!user?.id || !rappId) {
      toast.error("You are not logged in.");
      return;
    }
    else if (!comments.trim()) {
      setError("Comment cannot be empty.");
      toast.error("Comment cannot be empty!");
      return;
    }
    setLoading(true);

    try {
      await fetch(
        `${process.env.NEXT_PUBLIC_SERVER_URL}/api/rapps/comment/${rappId}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
          body: JSON.stringify({ comments }),
        }
      );
      toast.success("Comment added successfully!");
      fetchComments();
      setComments("");
      window.location.reload();
    } catch (error) {
      toast.error("Failed to add comment. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const fetchComments = async () => {
    try {
      const result = await fetch(
        `${process.env.NEXT_PUBLIC_SERVER_URL}/api/rapps/comment/${rappId}`,
        {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
        }
      );

      const data = await result.json();
      if (data.success) {
        setUserComments(data.comments);
      }
    } catch (error) {
      console.error("Error submitting comment:", error);
      toast.error("Something went wrong. Please try again.");
    }
  };

  useEffect(() => {
    fetchComments();
  }, []);

  useEffect(() => {
    const intervalId = setInterval(() => {
      setActiveIndex((prevIndex) =>
        prevIndex === userComments.length - 1 ? 0 : prevIndex + 1
      );
    }, 4000);

    return () => clearInterval(intervalId);
  }, [userComments.length]);

  const handleEditComment = (comment) => {
    setComments(comment.comment);
    setIsEditing(true);
  };

  const userHasComments = userComments.some(
    (commentData) => commentData.user.id === user?.id
  );
  const handleEditClick = (commentData) => {
    setComments(commentData.comment);
    setIsEditing(true);
  };

  return (
    <>
      <div className="flex flex-col mt-24 mb-4">
        <div className="border-t-2 border-gray-300 m-4"></div>
        <div className="flex items-center justify-between">
          <h2 className="text-lg">Reviews </h2>

          <Modal>
            <ModalTrigger className="bg-indigo-700 dark:bg-white dark:text-black text-white flex justify-center group/modal-btn">
              <span
                onClick={handleReviewClick}
                className="text-center transition duration-500"
              >
                <span className="flex gap-1">
                  Comment{" "}
                  <span>
                    <Plus />
                  </span>
                </span>
              </span>
            </ModalTrigger>

            {isReviewOpen && (
              <ModalBody className="bg-indigo-600">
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
                          target.style.height =` ${target.scrollHeight}px`;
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

      <div className="">
        {userComments.length > 0 ? (
          <div className="w-full flex mt-4">
            <div className="relative w-full max-w-xl rounded-lg shadow-2xl p-0 overflow-hidden">
              {/* <div
                className="overflow-y-auto h-64  rounded-lg shadow-md"
                style={{ height: "400px" }}
              > */}
              {userComments.map((commentData, index) => (
                <div
                  key={commentData.id}
                  className="flex flex-col mb-4 p-4 bg-black/30 rounded-lg shadow-md"
                >
                  <div className="flex items-center gap-2 mb-2">
                    <Image
                      src={
                        commentData.user.profileImage?.url ||
                        "https://t4.ftcdn.net/jpg/02/29/75/83/360_F_229758328_7x8jwCwjtBMmC6rgFzLFhZoEpLobB6L8.jpg"
                      }
                      alt={`${commentData.user.user_name}'s profile`}
                      className="w-10 h-10 rounded-full shadow-md border-2 border-indigo-600"
                      width="500"
                      height="500"
                    />
                    <Link
                      href={`/users/${commentData.user.user_name}`}
                      // target="_blank"
                      className=" text-white font-semibold py-1 rounded"
                    >
                      {/* <p className="text-indigo-600 font-medium text-base"> */}
                      {commentData.user.user_name}
                      {/* </p> */}
                    </Link>
                  </div>
                  <p className="text-indigo-200 text-sm italic break-words">
                    {expandedComments.has(commentData.id)
                      ? commentData.comment
                      :`${commentData.comment.slice(0, 500)}`}
                  </p>

                  {commentData.comment.length > 500 && (
                    <button
                      onClick={() => toggleExpanded(commentData.id)}
                      className="text-blue-500 text-sm mt-2 focus:outline-none"
                    >
                      {expandedComments.has(commentData.id)
                        ? "Show Less"
                        : "Show More"}
                    </button>
                  )}
                </div>
              ))}
              {/* </div> */}
            </div>
          </div>
        ) : (
          <div className="text-center text-white font-semibold">
            No comments yet.
          </div>
        )}
      </div>
    </>
  );
}
