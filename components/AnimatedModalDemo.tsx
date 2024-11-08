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

export function AnimatedModalDemo({ user, rappId, rapp }) {
  const [comments, setComments] = useState("");
  const [userComments, setUserComments] = useState([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [loading, setLoading] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const toggleExpanded = () => setIsExpanded((prev) => !prev);

  const handleAddComment = async () => {
    if (!user?.id || !rappId) {
      toast.error("You are not logged in.");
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

  return (
    <div className="flex items-center justify-center">
      <Modal>
        <ModalTrigger className="bg-indigo-700 dark:bg-white dark:text-black text-white flex justify-center group/modal-btn">
          <span className="group-hover/modal-btn:translate-x-40 text-center transition duration-500">
            Review
          </span>
          <div className="-translate-x-40 group-hover/modal-btn:translate-x-0 flex items-center justify-center absolute inset-0 transition duration-500 text-white z-20">
            comment
          </div>
        </ModalTrigger>
        <ModalBody className="bg-indigo-600">
          <ModalContent>
            <h4 className="text-lg md:text-2xl text-white dark:text-neutral-100 font-bold text-center mb-4">
              Give Your{" "}
              <span className="px-1 py-0.5 rounded-md ">FeedBack</span> ✍️
            </h4>

            {userComments.length > 0 ? (
              <div className="w-full flex">
                <div className="relative w-full max-w-xl rounded-lg shadow-2xl p-0 overflow-hidden">
                  <div
                    className="flex transition-transform duration-500"
                    style={{
                      transform: `translateX(-${activeIndex * 100}%)`,
                      // width: `${userComments.length * 100}%`,
                    }}
                  >
                    {userComments.map((commentData, index) => (
                      <div
                        key={commentData.id}
                        className="w-full flex-shrink-0 mr-4 rounded-lg -ml-2 bg-white shadow-2xl p-5"
                      >
                        <div>
                          <div className="flex justify-between w-full mb-4">
                            <div className="flex items-center gap-2">
                              <Image
                                src={
                                  commentData.user.profileImage?.url ||
                                  "https://t4.ftcdn.net/jpg/02/29/75/83/360_F_229758328_7x8jwCwjtBMmC6rgFzLFhZoEpLobB6L8.jpg"
                                }
                                alt={`${commentData.user.user_name}'s profile`}
                                className="rounded-full shadow-md border-4 border-indigo-600"
                                width={40}
                                height={30}
                              />
                              <p className="text-gray-900 font-medium text-base">
                                {commentData.user.user_name}
                              </p>
                            </div>
                          </div>
                          <div className="w-full overflow-y-auto">
                            <div className="border-l-2 border-gray-300 mr-4"></div>
                            <p
                              id="commentScroll"
                              className="text-gray-700 w-full pl-4 min-h-20 max-h-32 text-base break-words overflow-y-auto"
                              style={{ lineHeight: "20px" }}
                            >
                              {isExpanded
                                ? commentData.comment
                                : `${commentData.comment.slice(0, 100)}...`}
                            </p>
                            <div>
                              {commentData.comment.length > 30 && (
                                <button
                                  onClick={toggleExpanded}
                                  className="text-blue-500 text-sm pl-4 mt-1 focus:outline-none"
                                >
                                  {isExpanded ? "Show Less" : "Show More"}
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center text-white font-semibold">
                No comments yet.
              </div>
            )}

            <div className="flex flex-col mt-4">
              {userComments.map((commentData) =>
                commentData.user.id === user?.id ? (
                  <button
                    key={commentData.id}
                    onClick={() => handleEditComment(commentData)}
                    className="text-white underline  text-end mb-2"
                  >
                    Edit Comment
                  </button>
                ) : null
              )}
            </div>

            {userHasComments ? (
              isEditing && (
                <>
                  <div className="w-full mt-0">
                    <h2 className="text-xl font-semibold mb-4">
                      Edit Your Comment Here...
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
                      className="w-full max-h-28 p-2 border bg-indigo-700 rounded mb-4 outline-none text-white resize-none overflow-y-auto"
                    />
                  </div>
                  <button
                    onClick={handleAddComment}
                    disabled={loading}
                    className="bg-black/30 text-white dark:bg-white dark:text-black text-sm px-2 py-1 rounded-md border border-black/30 w-28"
                  >
                    {loading ? "Editing..." : "Comment"}
                  </button>
                </>
              )
            ) : (
              <>
                <div className="w-full mt-8">
                  <h2 className="text-xl font-semibold mb-4">
                    Comment Here...
                  </h2>
                  <textarea
                    value={comments}
                    onChange={(e) => setComments(e.target.value)}
                    onInput={(e) => {
                      const target = e.target as HTMLTextAreaElement; // Cast EventTarget to HTMLTextAreaElement
                      target.style.height = "auto"; // Reset height to auto to calculate correct scrollHeight
                      target.style.height = `${target.scrollHeight}px`; // Set height based on scrollHeight
                    }}
                    placeholder="Write your comment here..."
                    className="w-full max-h-28 p-2 border bg-indigo-700 rounded mb-4 outline-none text-white resize-none overflow-y-auto"
                  />
                </div>
                <button
                  onClick={handleAddComment}
                  disabled={loading}
                  className="bg-black/30 text-white dark:bg-white dark:text-black text-sm px-2 py-1 rounded-md border border-black/30 w-28"
                >
                  {loading ? "Commenting..." : "Comment"}
                </button>
              </>
            )}
          </ModalContent>
          {/* {!userHasComments && <ModalFooter className="gap-4 bg-indigo-500">
            
          </ModalFooter>} */}
        </ModalBody>
      </Modal>
    </div>
  );
}
