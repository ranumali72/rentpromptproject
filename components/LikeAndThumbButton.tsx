"use client";
import { useState, useEffect } from "react";
import { Heart } from "lucide-react";
import { User } from "@/server/payload-types";
import { toast } from "sonner";
import { useAuthModal } from "@/components/Auth/AuthModal";
import { useUser } from "@/app/context/UserContext";

interface LikeAndThumbButtonProps {
  userPortfolio: User;
  likes: number;
  loginUser: User;
}

const LikeAndThumbButton: React.FC<LikeAndThumbButtonProps> = ({
  userPortfolio,
  likes,
  loginUser,
}) => {
  const [loading, setLoading] = useState(true);
  const [isLike, setIsLike] = useState(false);
  const [likesCount, setLikesCount] = useState(likes);
  const { openModal } = useAuthModal();
  const { user: contextUser } = useUser();
  const activeUser = contextUser || loginUser;

  useEffect(() => {
    const fetchIsLike = () => {
      if (!activeUser) {
        setIsLike(false);
        setLoading(false);
        return;
      }
      const likeUsers = userPortfolio?.likes?.map((likeUser: any) => likeUser?.user) ?? [];
      setIsLike(likeUsers?.includes(activeUser?.id));
      setLoading(false);
    };

    fetchIsLike();
  }, [userPortfolio?.id, activeUser]);

  const handleLike = async () => {
    if (!activeUser) { openModal("signin"); return; }

    setLoading(true);
    
    try {
      const result = await fetch(
        `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/users/likes-details/${userPortfolio?.id}`,
        {
          method: "GET",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
        }
      );

      if (!result.ok) {
         toast.error("There have some technical issue, please try again later.")
        setLoading(false);
        return;
      }
      const body = await result.json();
      
      setIsLike(body.isLikeUpdated);
      setLikesCount(body.likes);
      setLoading(false);
    } catch (error) {
      toast.error("There have some technique issue, please try again later.")
      setLoading(false);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="absolute top-[120px] sm:top-[110px] -right-0 backdrop-blur-3xl bg-white/30 flex items-center gap-2 px-2 py-1 rounded-xl flex ">
      <div className="flex gap-1 justify-center items-center">
        <Heart
          className={`cursor-pointer transition ${
            isLike ? "fill-red-600 text-red-600 " : "text-white"
          } ${loading ? "pointer-events-none animate-pulse text-red-500 fill-red-500" : ""}`}
          onClick={handleLike}
        />
        <div className="text-muted">{likesCount}</div>
      </div>
    </div>
  );
};

export default LikeAndThumbButton;