"use client";
import { useState, useEffect } from "react";
import axios from "axios";
import { Heart, ThumbsUp } from "lucide-react";
import { User } from "@/server/payload-types";

interface LikeAndThumbButtonProps {
  userPortfolio: User;
  likes: number;
}

const LikeAndThumbButton: React.FC<LikeAndThumbButtonProps> = ({
  userPortfolio,
  likes,
}) => {
  const [loggedInUser, setLoggedInUser] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [isLike, setIsLike] = useState(false);
  const [isThumb, setIsThumb] = useState(false);
  const [likesCount, setLikesCount] = useState(likes);

  useEffect(() => {
    const fetchLoggedInUser = async () => {
      try {
        const res = await fetch(`${process.env.PAYLOAD_PUBLIC_SERVER_URL}/api/users/me`);
        const data = await res.json();
        if (!data) {
          setLoading(false);
        } else {
          console.log("LoggedInUser>>>>>>>>>", data.user);
          setLoggedInUser(data?.user);

          const likeUsers = userPortfolio?.likes?.map(
            (likeUser: any) => likeUser?.user?.id
          ) ?? [];
          setIsLike(likeUsers?.includes(data?.user?.id));
        }
      } catch (error) {
        console.error("Error fetching logged-in user", error);
        setLoading(false);
      }
    };

    fetchLoggedInUser();
  }, [userPortfolio?.id]);

  const handleLike = async () => {
    if (!loggedInUser) {
      console.log("User is not logged in.");
      return;
    }

    const result = await fetch(
      `${process.env.PAYLOAD_PUBLIC_SERVER_URL}/api/users/likes-details/${userPortfolio?.id}`,
      {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          "Access-Control-Allow-Origin": "*",
        },
        credentials: "include",
      }
    );

    if (!result.ok) {
      console.log("Server error. Are you online?");
      return;
    }

    const body = await result.json();
    setIsLike(body.isLikeUpdated);
    setLikesCount(body.likes);

    console.log("API Response>>>>>>>>>>>", body);
  };

  return (
    <div className="absolute sm:top-[116px] top-20 sm:-right-0 right-0 backdrop-blur-3xl bg-white/30 flex items-center gap-2 px-2 py-1 rounded-xl flex ">
      <div className="flex gap-1">
        <Heart
          className={`text-red-600 cursor-pointer ${
            isLike ? "fill-red-600" : ""
          }`}
          onClick={handleLike}
        />
        <div className="text-muted">{likesCount}</div>
      </div>
    </div>
  );
};

export default LikeAndThumbButton;
