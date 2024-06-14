import Image from "next/image";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import ImageSlider from "@/components/ImageSlider";
import { BadgeCheck, Star, Info, History } from "lucide-react";


function rentSpace() {
  return (
    <div className="flex flex-col md:flex-row justify-center gap-10 text-white p-6">
      <div className="w-auto md:w-1/2">
        <div className="flex flex-col mb-4">
          <Image
            width="500"
            height="500"
            src="/img/prompt2.png"
            alt="App Icon"
            className="w-96 h-60 object-cover rounded mr-3 mb-4"
          />
          <div>
            <h1 className="text-3xl font-bold">Title</h1>
            <div className="flex flex-row items-center">
            <BadgeCheck
                      aria-hidden="true"
                      className="w-5 mr-1 flex-shrink-0 text-white"
                    />
            <p className="text-white">Verified/Unverified</p>
            </div>
          </div>
        </div>
        <div className="flex items-center mb-4">
          <Image
            width="500"
            height="500"
            src="/img/prompt6.png"
            alt="User Avatar"
            className="w-10 h-10 rounded-full mr-2"
          />
          <span className="bg-white text-indigo-600 px-2 py-1 rounded">@ango0410</span>
          <span className="ml-4 flex items-center">
            <svg
              aria-hidden="true"
              className="w-4 h-4 text-zinc-400 mr-1"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M5 13l4 4L19 7"
              />
            </svg>{" "}
            15
          </span>
          <div className="flex flex-row items-center">
          <p className="ml-4 flex items-center">
            5.0
          </p>
          <Star className="w-4 ml-1 fill-white"/>
          </div>
          <span className="ml-4 text-zinc-400">1 rating</span>
        </div>
        <p className="text-zinc-400 mb-4">
          Unique fashion portrait of ARTIST with original collage style, pastel
          hues, and bold outlines.{" "}
          <a href="#" className="text-blue-400">
            ...more
          </a>
        </p>
        <p className="text-zinc-400 mb-4">1 hour ago</p>
        <p className="mb-4">Click an example to load it into the app</p>
        <div className="flex overflow-x-scroll space-x-4 mb-4">
          <Image
            width="500"
            height="500"
            src="/img/prompt6.png"
            alt="Example 1"
            className="w-36 h-36 rounded-lg"
          />
          <Image
            width="500"
            height="500"
            src="/img/prompt6.png"
            alt="Example 2"
            className="w-36 h-36 rounded-lg"
          />
          <Image
            width="500"
            height="500"
            src="/img/prompt6.png"
            alt="Example 3"
            className="w-36 h-36 rounded-lg"
          />
          <Image
            width="500"
            height="500"
            src="/img/prompt6.png"
            alt="Example 4"
            className="w-36 h-36 rounded-lg"
          />
          <Image
            width="500"
            height="500"
            src="/img/prompt6.png"
            alt="Example 4"
            className="w-36 h-36 rounded-lg"
          />
          <Image
            width="500"
            height="500"
            src="/img/prompt6.png"
            alt="Example 4"
            className="w-36 h-36 rounded-lg"
          />
          {/* Add more images as needed */}
        </div>
        <div className="bg-indigo-600 p-4 rounded-lg">
          <h2 className="text-xl mb-2">Related prompt</h2>
          <div className="flex items-center">
            <Image
              width="500"
              height="500"
              src="/img/prompt6.png"
              alt="Related Prompt Image"
              className="w-32 h-20 object-cover rounded mr-3"
            />
            <div>
              <h3 className="text-lg">Artists Fashion Collages</h3>
              <p className="text-zinc-400">Midjourney</p>
              <p className="text-zinc-400">$3.99</p>
            </div>
          </div>
        </div>
      </div>

      <div>
        <div className="bg-indigo-800 border-2 border-indigo-600 text-white px-6 py-4 rounded-lg shadow-lg max-w-md mx-auto">
          <div className="flex justify-between items-center mb-2">
            <h2 className="text-lg font-bold">Try this Prompt</h2>
            <div className="flex space-x-2">
              <History className="text-white"/>
              <Info className="text-white"/>
            </div>
          </div>
          <p className="mb-2">Choose a theme related to vision</p>
          <Input
            type="text"
            className="w-full p-2 bg-indigo-600 rounded-lg"
            placeholder="Enter keyword"
            value=""
          />
          <div>
            <div className="flex justify-center items-center mt-4">
              <Image
                width="500"
                height="500"
                src="/img/prompt9.png"
                alt="coins"
              />
            </div>
          </div>
          <div className="flex justify-center items-center">
            <Button
              className="bg-gradient-to-br from-indigo-600 to-indigo-700 text-white p-3  rounded mt-4 flex items-center focus:ring-offset-2 dark:focus:ring-offset-gray-800 transition-all hover:scale-[1.02] hover:shadow-lg hover:shadow-blue-gray-500/20 focus:scale-[1.02] focus:opacity-[0.85] focus:shadow-none active:scale-100 active:opacity-[0.85] active:shadow-none"
              variant="secondary"
            >
              {/* <Image width="500"
                  height="500" src="/img/prompt8.png" alt="play" /> */}
              Run Now for ₹ 99.9
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
export default rentSpace;
