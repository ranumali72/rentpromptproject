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

export function AnimatedModalDemo({ user, rappId }) {
  const [comments, setComments] = useState<string>();
  const [userComments, setUserComments] = useState([]);
  const [showComments, setShowComments] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);

  const handleAddComment = async () => {
    if (!user?.id || !rappId) {
      toast.error("You are not logged in.");
      return;
    }
    try {
      const result = await fetch(
        `${process.env.NEXT_PUBLIC_SERVER_URL}/api/rapps/comment/${rappId}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Access-Control-Allow-Origin": "*",
          },
          credentials: "include",
          body: JSON.stringify({ comments }),
        }
      );
      toast.success("Comment added successfully!");
      window.location.reload();
      // console.log("result", result);
    } catch (error) {
      toast.error("Failed to add comment. Please try again.");
    }

    setComments("");
  };

  const fetchComments = async () => {
    try {
      const result = await fetch(
        `${process.env.NEXT_PUBLIC_SERVER_URL}/api/rapps/comment/${rappId}`,
        {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            "Access-Control-Allow-Origin": "*",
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
  // console.log("userComments", userComments);
  useEffect(() => {
    fetchComments();
  }, []);

  useEffect(() => {
    const intervalId = setInterval(() => {
      setActiveIndex((prevIndex) =>
        prevIndex === userComments.length - 1 ? 0 : prevIndex + 1
      );
    }, 5000);

    return () => clearInterval(intervalId);
  }, [userComments.length]);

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
            {/* Carousel Container */}
            {userComments.length > 0 ? (
              <div className="w-full flex bg-gradient-to-r from-blue-500 rounded-xl to-indigo-500">
                {/* Add overflow-hidden here */}
                <div className="relative w-full max-w-xl bg-white rounded-xl shadow-lg p-4 overflow-hidden">
                  {/* The flex container for the comments */}
                  <div
                    className="flex transition-transform duration-500"
                    style={{
                      transform: `translateX(-${activeIndex * 100}%)`, // Slide only one comment at a time
                      width: `${userComments.length * 100}%`, // Set width to accommodate all comments
                    }}
                  >
                    {userComments
                      .slice()
                      .reverse()
                      .map((commentData, index) => (
                        <div
                          key={commentData.id}
                          className="w-full flex-shrink-0 flex flex-col items-start justify-start"
                          style={{ width: "100%" }}
                        >
                          {/* New UI for Profile Image and Comment */}
                          <div className="flex justify-start mb-4 gap-2">
                            <Image
                              src={
                                commentData.user.profileImage?.url ||
                                "https://spng.pngfind.com/pngs/s/16-168087_wikipedia-user-icon-bynightsight-user-image-icon-png.png"
                              }
                              alt={`${commentData.user.user_name}'s profile`}
                              className="rounded-full shadow-md border-4 border-indigo-600"
                              width={40}
                              height={30}
                            />
                            <p className="text-gray-900 font-medium text-base mt-1.5">
                              {commentData.user.user_name}
                            </p>
                          </div>
                          {/* New Styled Comment Box */}
                          <div className="w-[490px] h-20 -mt-3 p-2 overflow-y-auto">
                            <p
                              className="text-gray-700 w-full text-base break-words"
                              style={{ wordWrap: "break-word" }}
                            >
                              {commentData.comment}
                            </p>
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

            {/* Comment Section Here */}
            <div>
              <div className="w-full">
                <div className="mt-8">
                  <h2 className="text-xl font-semibold mb-4">
                    Comment Here...
                  </h2>
                  <textarea
                    value={comments}
                    onChange={(e) => setComments(e.target.value)}
                    placeholder="Write your comment here..."
                    className="w-full p-2 border bg-gray-500/50 rounded mb-4 outline-none text-black resize-none"
                  />
                </div>
              </div>
            </div>
          </ModalContent>
          <ModalFooter className="gap-4 bg-indigo-500">
            <button
              onClick={handleAddComment}
              className="bg-black/30 text-white dark:bg-white dark:text-black text-sm px-2 py-1 rounded-md border border-black/30 w-28"
            >
              Comment
            </button>
          </ModalFooter>
        </ModalBody>
      </Modal>
    </div>
  );
}
