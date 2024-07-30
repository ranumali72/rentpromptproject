"use client";
import { useState, useEffect } from "react";
import axios from "axios";
import { Heart, ThumbsUp } from "lucide-react";
import { User } from "@/server/payload-types";
import { toast } from 'sonner'
import { Icons } from "./Icons";

interface LikeAndThumbButtonProps {
  userPortfolio: User;
  likes: number;
}

const LikeAndThumbButton: React.FC<LikeAndThumbButtonProps> = ({
  userPortfolio,
  likes,
}) => {
  const [loggedInUser, setLoggedInUser] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [isLike, setIsLike] = useState(false);
  const [likesCount, setLikesCount] = useState(likes);

  useEffect(() => {
    const fetchLoggedInUser = async () => {
      try {
        const res = await fetch(`/api/users/me`);
        const data = await res.json();
        if (!data) {
          setLoading(false);
        } else {
          setLoggedInUser(data?.user);

          const likeUsers = userPortfolio?.likes?.map(
            (likeUser: any) => likeUser?.user?.id
          ) ?? [];
          setIsLike(likeUsers?.includes(data?.user?.id));

          setLoading(false);
        }
      } catch (error) {
        console.error("Error fetching logged-in user", error);
        setLoading(false);
      }
    };

    fetchLoggedInUser();
  }, [userPortfolio?.id]);

  useEffect(() => {

  },[isLike])

  const handleLike = async () => {
    if (!loggedInUser) {
      toast.error('You are not logged in.')
      return;
    }
    setLoading(true);

    const result = await fetch(
      `/api/users/likes-details/${userPortfolio?.id}`,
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
      setLoading(false);
      return;
    }

    const body = await result.json();
    setIsLike(body.isLikeUpdated);
    setLikesCount(body.likes);
    setLoading(false);
  };

  // if (loading)
  //   return (
  //     <div className="fixed flex inset-0 items-center justify-center bg-black/[0.2] p-2 backdrop-blur-md z-50 ">
  //       <Icons.logo className="w-[15%] md:w-[10%] lg:w-[5%] fill-white animate-pulse" />
  //     </div>
  //   );

  return (
    <div className="absolute top-[107px] sm:top-[116px] -right-0 backdrop-blur-3xl bg-white/30 flex items-center gap-2 px-2 py-1 rounded-xl flex ">
      <div className="flex gap-1 justify-center items-center">
      {loading ? <div className="loader" style={{width: '20px', height: '20px'}}></div> : <Heart
          className={`cursor-pointer ${
            isLike ? "fill-red-600 text-red-600 " : "text-white"
          }`}
          onClick={handleLike}
        />}
        <div className="text-muted">{likesCount}</div>
      </div>
    </div>
  );
};

export default LikeAndThumbButton;
