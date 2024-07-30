"use client";
import { useState, useEffect } from "react";
import axios from "axios";
import { User } from "@/server/payload-types";
import { toast } from 'sonner'

interface FollowButtonProps {
  userId: string;
  followers: number;
  following: number;
}

const FollowButton: React.FC<FollowButtonProps> = ({ userId, followers, following }) => {
  const [loggedInUser, setLoggedInUser] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [isFollowing, setIsFollowing] = useState(false);
  const [followersCount, setFollowersCount] = useState(followers);
  const [followingCount, setFollowingCount] = useState(following);

  useEffect(() => {
    const fetchLoggedInUser = async () => {
      try {
        const res = await fetch("http://localhost:3000/api/users/me");
        const data = await res.json();
        if (!data) {
          setLoading(false);
          setIsFollowing(false);
        } else {
          // console.log("LoggedInUser>>>>>>>>>", data.user);
          setLoggedInUser(data.user);

          const following = data.user.following?.map(
            (followedUser: any) => followedUser?.user?.id
          );
          // console.log("following>>>>>>>>>", following);
          setIsFollowing(following?.includes(userId));
          setLoading(false);
        }
      } catch (error) {
        console.error("Error fetching logged-in user", error);
        setLoading(false);
      }
    };

    fetchLoggedInUser();
  }, [userId]);

  const handleFollow = async () => {
    if (!loggedInUser) {
      toast.error('You are not logged in.')
      return;
    }

    setLoading(true);

    const result = await fetch(
      `http://localhost:3000/api/users/follow-details/${userId}`,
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
    setIsFollowing(body.isFollowingUpdated);
    setFollowersCount(body.Followers);
    setLoading(false);

    // console.log("API Response>>>>>>>>>>>", body);
  };

  return (
    <>
      <div className="sm:flex gap-3 sm:gap-10 items-center">
        <button
          onClick={handleFollow}
          className="w-max bg-muted-foreground cursor-pointer px-1 py-px sm:px-4 sm:py-1 rounded-lg text-muted sm:text-lg text-base sm:font-medium font-normal"
        >
          {loading ? <div className="loader" style={{width: '28px', height: '28px'}}></div> : <div>{isFollowing ? "Unfollow" : "Follow"}</div>}
        </button>
        <div className="flex gap-1 sm:gap-2 mt-2 sm:mt-0">
          <div className="text-muted-foreground">{followersCount} Followers</div>
          <div className="text-muted-foreground"> . </div>
          <div className="text-muted-foreground">{followingCount} Following</div>
        </div>
      </div>
    </>
  );
};

export default FollowButton;