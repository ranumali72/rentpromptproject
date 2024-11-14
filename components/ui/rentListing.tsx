"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";
import {
  Drawer,
  DrawerContent,
  DrawerTitle,
  DrawerDescription,
} from "@/components/ui/drawer";
import Link from "next/link";
import { Skeleton } from "./skeleton";
import { Rapp } from "@/server/payload-types";
import RentProduct from "../RentProducts";
import coinImage from "../../public/img/coin-png.png";
import Container from "./container";
import { Heart, Sparkles, Star } from "lucide-react";
import { User } from "../../server/payload-types";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { CreateSessionOutputFilterSensitiveLog } from "@aws-sdk/client-s3";
import remarkGfm from "remark-gfm";
import rehypeRaw from "rehype-raw";
import ReactMarkdown from "react-markdown";
import TotalRating from "../TotalRating";

interface RentListingProps {
  rentproduct: Rapp | any;
  index: number;
  className?: string;
  component?: string;
  user?: User;
}

const RentListing = ({
  rentproduct,
  index,
  className,
  component,
  user,
}: RentListingProps) => {
  const [isVisible, setIsVisible] = useState<boolean>(false);
  const [isSuccess, setIsSuccess] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);
  const [likes, setLikes] = useState(rentproduct?.likes_length ?? 0);
  const [isLike, setIsLike] = useState(false);
  const [buttonLoading, setbuttonLoading] = useState<boolean>(false);
  const router = useRouter();
  const [totalRating, setTotalRating] = useState<number>(0);

  const handleRatingFetched = (rating: number) => {
    setTotalRating(rating); // Store the total rating in parent state
  };

  useEffect(() => {
    // if (rentproduct?.likes_id && user?.id) {
    //   setIsLike(
    //     rentproduct.likes_id.some((like: any) =>  rentproduct.likes_user_id === user.id)
    //   );
    // }


    if (rentproduct?.likes_id && user?.id) {
      setIsLike(
        rentproduct?.likes_user_id?.includes(user.id) // Check if user.id is in likes_user_id array
      );
    }
    if (rentproduct?.likes_id) {
      setLikes(rentproduct.likes_length);
    }
  }, [rentproduct, user]);

  useEffect(() => {
    const timeout = setTimeout(() => {
      setIsSuccess(false);
    }, 2000);

    return () => clearTimeout(timeout);
  }, [isSuccess]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsVisible(true);
    }, index * 75);

    return () => clearTimeout(timer);
  }, [index]);

  const validUrls = rentproduct?.images
    .map(({ image }) => (typeof image === "string" ? image : image.url))
    .filter(Boolean) as string[];

  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [activeImage, setActiveImage] = useState(validUrls ? validUrls[0] : "");
  const [isDescriptionExpanded, setIsDescriptionExpanded] = useState(false);

  const handleImageClick = (imageSrc: string) => setActiveImage(imageSrc);

  if (!rentproduct || !isVisible) return <ProductPlaceholder />;

  const toggleDescription = () =>
    setIsDescriptionExpanded(!isDescriptionExpanded);

  const handleLikeClick = async (rentproductId: string) => {
    if (!user?.id) {
      toast.error("You are not logged in.");
      return;
    }

    const result = await fetch(
      `${process.env.NEXT_PUBLIC_SERVER_URL}/api/rapps/rappsLikes/${rentproductId}`,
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
    setLikes(body.likeCount);
    setIsLike(body.isLikeUpdated);
  };

  const handleLinkClick = () => {
    setbuttonLoading(true);
    router.push(`/rent/${rentproduct.slug}`);
  };

  return (
    <>
      <div
        className={cn(
          `w-auto ${
            component === "userPortfolio" ? "" : "max-w-96"
          } bg-transparent rounded-lg overflow-hidden  relative cursor-pointer hover:shadow-xl transition-shadow duration-300 ease-in-out`,
          className
        )}
        onClick={() => setIsDrawerOpen(true)}
      >
        {rentproduct.isFeatured === true && (
          <div className="absolute top-0 right-0 w-auto  z-20 text-sm font-bold text-indigo-700 rounded-xl flex justify-center items-center">
            <div className="relative bg-gradient-to-r from-indigo-400 to-cyan-400 text-white text-xs font-extrabold px-2 py-1 rounded-bl-lg shadow-lg overflow-hidden animate-pulse-glow">
              FEATURED
              <span className="absolute inset-0 bg-gradient-to-r from-transparent to-blue-600 opacity-80 w-full h-full transform translate-x-full animate-slide-glow" />
            </div>
          </div>
        )}
        <div className="h-full aspect-ratio-3/2">
          <Image
            alt="image"
            className="h-full w-full object-cover object-center"
            width="1000"
            height="1000"
            src={
              validUrls[0]
                ? validUrls[0]
                : "https://pub-9991e1a416ba46d0a4bef06e046435a1.r2.dev/DummyRapps.png"
            }
          />
          <div className="text-white absolute bg-indigo-500 bg-black/[0.4] p-2 backdrop-blur-md w-full h-10 bottom-0 left-0 z-20">
            <div className="flex flex-row justify-between gap-2">
              <p className="font-bold text-md truncate">{rentproduct.name}</p>
              <div className={`flex ${totalRating ? 'gap-2' : 'gap-0'} items-center bg-black/35 px-2 rounded-md`}>
                
                <div className=" flex items-center rounded-md gap-1">
                  <TotalRating rappId={rentproduct.id} user={rentproduct} onRatingFetched={handleRatingFetched}/>
                </div>
                <div className="flex items-center rounded-md gap-[3px]">
                  <Heart
                    className={`cursor-pointer h-4 w-4 ${isLike ? "text-red-500 fill-red-500" : ""}`}
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      handleLikeClick(rentproduct.id);
                    }}
                  />
                  <p className="font-semibold text-xs sm:text-sm md:text-sm">
                    {likes}
                  </p>
                </div>
              </div>
            </div>
          </div>
          <div className="absolute top-2 left-2 bg-indigo-500 px-2 py-1 rounded text-xs">
            {rentproduct.modelType}
          </div>
          {/* <div className="absolute top-2 right-2 bg-indigo-500 px-2 py-1 rounded text-xs">
            4.0 ★
          </div> */}
        </div>
      </div>
      <Drawer open={isDrawerOpen} onOpenChange={setIsDrawerOpen}>
        <DrawerContent className="max-h-[80vh] md:max-h-[70vh] py-2 justify-between">
          <Container>
            <div className="flex flex-col md:flex md:flex-row mx-4 gap-2">
              <div className="flex flex-col md:grid md:grid-cols-2 gap-4 md:w-1/2">
                <Image
                  src={
                    validUrls[0]
                      ? validUrls[0]
                      : "https://pub-9991e1a416ba46d0a4bef06e046435a1.r2.dev/DummyRapps.png"
                  }
                  className="h-40 md:h-60 lg:h-60 object-cover object-center rounded-lg"
                  height="400"
                  width="400"
                  alt="thumbnail"
                />
                <div className="md:grid flex  md:grid-cols-2 overflow-x-scroll whitespace-nowrap gap-2 md:w-fit no-scrollbar">
                  {validUrls.slice(1).map((imageSrc, index) => (
                    <div key={index} onClick={() => handleImageClick(imageSrc)}>
                      <Image
                        src={imageSrc}
                        className={`w-24 h-20 md:w-28 md:h-28 object-cover object-center rounded-lg ${
                          activeImage === imageSrc
                            ? "border-2 border-indigo-500"
                            : ""
                        }`}
                        height="100"
                        width="100"
                        alt="thumbnail"
                      />
                    </div>
                  ))}
                </div>
              </div>
              <div className=" md:w-1/2 flex-grow relative">
                <div className="flex justify-between items-center mb-2 sm:mb-2 lg:mb-3">
                  <DrawerTitle className="text-xl mb-1 truncate">
                    {rentproduct.name}
                  </DrawerTitle>
                  <div className="flex rounded-xl items-center bg-white/30 px-2 py-1 gap-2">
                    <Heart
                      className={`cursor-pointer ${
                        isLike ? "text-red-500 fill-red-500" : ""
                      }`}
                      onClick={(e) => {
                        handleLikeClick(rentproduct.id);
                      }}
                    />
                    <p className="font-bold">{likes}</p>
                  </div>
                </div>
                <DrawerDescription className="mb-1 max-h-20 md:max-h-48 overflow-y-auto">
                  <ReactMarkdown
                    components={{
                      a: ({ href, children }) => (
                        <a
                          href={href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-500 hover:underline"
                        >
                          {children}
                        </a>
                      ),
                    }}
                    remarkPlugins={[remarkGfm]}
                    rehypePlugins={[rehypeRaw]}
                  >
                    {isDescriptionExpanded
                      ? rentproduct.description
                      : `${rentproduct.description?.substring(0, 100)}...`}
                  </ReactMarkdown>
                  <span
                    className="text-indigo-500 cursor-pointer"
                    onClick={toggleDescription}
                  >
                    {isDescriptionExpanded ? " Show less" : " Show more"}
                  </span>
                </DrawerDescription>

                <Link href={`/users/${rentproduct?.creator?.user_name}`}>
                  <p className="my-2 hover:text-indigo-400">
                    @{rentproduct?.creator?.user_name || "Anonymous"}
                  </p>
                </Link>
                <div className={`flex flex-row rounded ${rentproduct.totalCost === 0 ? 'bg-green-500 pl-[7px] tracking-wider' : 'bg-white/30'} w-fit mb-3 px-2 items-center lg:mb-3`}>
                  <p className="text-xl font-bold">
                    {" "}
                    {rentproduct.totalCost === 0 ? "FREE" : rentproduct.totalCost}
                  </p>
                  {rentproduct.totalCost === 0 ? (
                    ""
                  ) : (
                    <img
                      src={coinImage.src}
                      alt="Coin"
                      style={{ width: "23px", height: "23px" }}
                       loading="lazy"
                    />
                  )}
                </div>
                <p className="pb-16 lg:pb-16">
                  {rentproduct.affiliated_with ? (
                    <div>
                      Affiliated With :{" "}
                      <a
                        href={rentproduct.affiliated_with}
                        className="text-green-500 underline "
                        target="_blank"
                      >
                        {rentproduct.affiliated_with.substring(0, 30) + "..."}
                      </a>
                    </div>
                  ) : (
                    ""
                  )}
                </p>
                <div className="absolute bottom-2 w-full">
                  <button
                    className="bg-gradient-to-br from-indigo-600 to-indigo-700 w-full text-white rounded-md h-10 font-medium text-center align-middle"
                    // href={`/rent/${rentproduct.id}`}
                    onClick={handleLinkClick}
                  >
                    {buttonLoading ? <div>Loading...</div> : "Try Now"}
                  </button>
                </div>
              </div>
            </div>
          </Container>
        </DrawerContent>
      </Drawer>
    </>
  );
};

export default RentListing;

const ProductPlaceholder = () => {
  return (
    <div className="flex flex-col w-full">
      <div className="relative bg-zinc-100 aspect-video w-full overflow-hidden rounded-xl">
        <Skeleton className="h-full w-full" />
      </div>
    </div>
  );
};
