"use client";
import { useState, useEffect } from "react";
// import { useRouter } from "next/router";
import Image from "next/image";
import { PlusCircleIcon } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

import { UserProduct } from "@/components/UserProduct";
import { SpaceEmptyPlaceholder } from "@/components/CreateSpace";
import ProfileSidebar from "@/components/ProfileSidebar";
import { YourProduct, madeForSpaces } from "../data/spaces";
import { spacelists } from "../data/spacelists";
import UserProfile from "@/components/ui/userprofile/userprofile";
import GeneralInfo from "@/components/ui/userprofile/generalinfo";
import AllProject from "@/components/ui/userprofile/allproject";
import EditProfile from "@/components/ui/userprofile/editprofile";
import SocialMediaIcon from "@/components/ui/userprofile/socialmedia";

export default function ProfilePage() {
  // const [initialValue, setInitialValue] = useState({
  //   cart: { items: [] },
  // coverImage: {
  //   createdAt: "",
  //   filename: "",
  //   filesize: 0,
  //   height: 0,
  //   id: "",
  //   mimeType: "",
  //   // sizes: { thumbnail: {}, card: {}, tablet: {} },
  //   updatedAt: "",
  //   url: "",
  //   user: {
  //     id: "",
  //     role: "user",
  //     email: "",
  //     createdAt: "",
  //     updatedAt: ""
  //   },
  //   width: 0
  // },
  // user: {
  //   createdAt: "",
  //   email: "",
  //   followers: [],
  //   following: [],
  //   generalInformation: {
  //     education: "",
  //     workExperience: "",
  //     skills: "",
  //     gender: "",
  //     age: ""
  //   },
  //   id: "",
  //   loginAttempts: 0,
  //   products: [],
  //   profileImage: {
  //     createdAt: "",
  //     filename: "",
  //     filesize: 0,
  //     height: 0,
  //     id: "",
  //     mimeType: "",
  //     sizes: { thumbnail: {}, card: {}, tablet: {} },
  //     updatedAt: "",
  //     url: "",
  //     user: {
  //       id: "",
  //       role: "user",
  //       email: "",
  //       createdAt: "",
  //       updatedAt: ""
  //     },
  //     width: 0
  //   },
  //   role: "user",
  //   socialMediaLinks: {
  //     facebook: "",
  //     instagram: "",
  //     twitter: "",
  //     github: "",
  //     discord: ""
  //   },
  //   updatedAt: "",
  //   user_name: ""
  // }
  // })
  const [user, setUser] = useState({
    coverImage :{
      filename: "",
      url:"",
    },
    profileImage :{
      filename: "",
      url:"",
    },
  });
  const [loading, setLoading] = useState(true);
  // const [coverImageUploaded, setCoverImageUploaded] = useState(false);
  // const [profileImageUploaded, setProfileImageUploaded] = useState(false);
  // const router = useRouter();
  // const { id } = router.query; // Assumes your URL is something like /profile/[id]

  useEffect(() => {
    fetchUserData();
  }, []);

  const fetchUserData = async () => {
    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_SERVER_URL}/api/users/me`,
        {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            "Access-Control-Allow-Origin": "*",
          },
          credentials: "include",
        }
      );
      console.log("response");
      console.log(response);
      console.log("response");
      if (!response.ok) {
        throw new Error("Network response was not ok");
      }
      const data = await response.json();
      const getdata = data.user;
      setUser(data.user);
    } catch (error) {
      console.error("Error fetching user data:", error);
    } finally {
      setLoading(false);
    }
  };


  console.log('====================================');
  console.log();
  console.log('====================================');

  const handleUpdateImage = async (type, file,) => {
    // e.preventDefault();
    const formData = new FormData();
    console.log('====================================');
    console.log("formData",type,file);
    console.log('====================================');
    formData.append('image', file);

    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_SERVER_URL}/api/users/me`,
        {method: "POST",
          headers: {
            "Access-Control-Allow-Origin": "*",
          },
          credentials: "include",
          body: formData,
        }
      );

      if (!response.ok) {
        throw new Error("Failed to upload image");
      }

      const data = await response.json();
      setUser((prevUser) => ({
        ...prevUser,
        [type]: data[type], // Assuming the API returns the updated user data with the new image URL
      }));
    } catch (error) {
      console.error("Error uploading image:", error);
    }
  };
 

  if (loading) return <div className="text-center">Loading...</div>;
  if (!user) return <div className="text-center">No user data found</div>;
  console.log("user.user data ====================================");
  console.log(user);
  console.log("====================================");
  return (
    <>
      <div className="block md:block">
        <div className="border-t">
          <div className="bg-background">
            <div className="grid lg:grid-cols-5 ">
              <div className="hidden lg:block">
                {/* User profile sidebar */}
                <ProfileSidebar playlists={spacelists} />
              </div>
              <div className="col-span-3 lg:col-span-4 lg:border-l">
                <div className="h-full px-4 py-6 lg:px-8">
                  {/* UserProfile component */}
                  <UserProfile
                    user={user}
                    onUpdateImage={handleUpdateImage}
                 
                  />

                  {/* General Information component */}
                  <GeneralInfo user={user} />

                  {/* social media */}
                  <SocialMediaIcon user={user}/>
                  {/* AllProject component */}
                  <AllProject user={user} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
