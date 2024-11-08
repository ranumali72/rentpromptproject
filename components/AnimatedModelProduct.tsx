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

export function AnimatedModelProduct({ user, productId, product }) {
  const [comments, setComments] = useState("");
  const [userComments, setUserComments] = useState([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);

// console.log("+++++productId+++++",productId);


  const handleAddComment = async () => {
    if (!user?.id || !productId) {
      toast.error("You are not logged in.");
      return;
    }
    setLoading(true);
    try {
      await fetch(
        `${process.env.NEXT_PUBLIC_SERVER_URL}/api/products/comment/${productId}`,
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
        `${process.env.NEXT_PUBLIC_SERVER_URL}/api/products/comment/${productId}`,
        {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
        }
      );

      const data = await result.json();
      console.log("++++result+++",result);
      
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

  // Slider logic for auto-switching comments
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
  // console.log("userComments", userComments);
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
          <h4 className="text-lg md:text-2xl text-white dark:text-neutral-100 font-bold text-center mb-8">
            Give Your{" "}
            <span className="px-1 py-0.5 rounded-md text-gray-600 bg-gray-100 dark:bg-neutral-800 dark:border-neutral-700 border border-gray-200">
              FeedBack
            </span>{" "}
            ✍️
          </h4>
  
          {/* Slider for comments */}
          {userComments.length > 0 ? (
            <div className="w-full flex bg-gradient-to-r from-blue-500 rounded-xl to-indigo-500">
              <div className="relative w-full max-w-xl bg-white rounded-xl shadow-lg p-4 overflow-hidden">
                <div
                  className="flex transition-transform duration-500"
                  style={{
                    transform: `translateX(-${activeIndex * 100}%)`,
                    width: `${userComments.length * 100}%`,
                  }}
                >
                  {userComments.map((commentData) => (
                    <div
                      key={commentData.id}
                      className="w-full flex-shrink-0 flex flex-col items-start justify-start"
                      style={{ width: "100%" }}
                    >
                      <div>
                        <div className="flex justify-between w-full mb-4 gap-2">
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
                        <div className="w-full p-1 -mt-4 overflow-y-auto">
                          <p
                            className="text-gray-700 w-72 min-h-20 max-h-32 text-base break-words overflow-y-auto"
                            style={{ lineHeight: "20px" }}
                          >
                            {commentData.comment}
                          </p>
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
  
          {/* Edit button section */}
          <div className="flex flex-col mt-4">
            {userComments.map((commentData) =>
              commentData.user.id === user?.id ? (
                <button
                  key={commentData.id}
                  onClick={() => handleEditComment(commentData)}
                  className="text-white underline w-fit text-start mb-2"
                >
                  Edit Comment
                </button>
              ) : null
            )}
          </div>
  
          {/* Comment input section */}
          {userHasComments ? (
            isEditing && (
              <>
                <div className="w-full mt-8">
                  <h2 className="text-xl font-semibold mb-4">Edit Your Comment Here...</h2>
                  <textarea
                    value={comments}
                    onChange={(e) => setComments(e.target.value)}
                    onInput={(e) => {
                      const target = e.target as HTMLTextAreaElement; // Cast EventTarget to HTMLTextAreaElement
                      target.style.height = 'auto'; // Reset height to auto to calculate correct scrollHeight
                      target.style.height = `${target.scrollHeight}px`; // Set height based on scrollHeight
                    }}
                    placeholder="Write your comment here..."
                    className="w-full p-2 border bg-gray-500/50 rounded mb-4 outline-none text-white resize-none overflow-hidden"
                    style={{ minHeight: "40px" }} // You can adjust the minHeight as needed
                  />
                </div>
                <button
                  onClick={handleAddComment}
                  disabled={loading}
                  className="bg-black/30 text-white dark:bg-white dark:text-black text-sm px-2 py-1 rounded-md border border-black/30 w-28"
                >
                  {loading ? "Editing..." : "Edit Comment"}
                </button>
              </>
            )
          ) : (
            <>
              <div className="w-full mt-8">
                <h2 className="text-xl font-semibold mb-4">Comment Here...</h2>
                <textarea
                  value={comments}
                  onChange={(e) => setComments(e.target.value)}
                  onInput={(e) => {
                    const target = e.target as HTMLTextAreaElement; // Cast EventTarget to HTMLTextAreaElement
                    target.style.height = 'auto'; // Reset height to auto to calculate correct scrollHeight
                    target.style.height = `${target.scrollHeight}px`; // Set height based on scrollHeight
                  }}
                  placeholder="Write your comment here..."
                  className="w-full p-2 border bg-gray-500/50 rounded mb-4 outline-none text-white resize-none overflow-hidden"
                  style={{ minHeight: "40px" }} // You can adjust the minHeight as needed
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
      </ModalBody>
    </Modal>
  </div>
  
  );
}
