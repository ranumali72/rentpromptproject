"use client";

import { useState } from "react";
import InfoBox from "./infobox";
import {
  FacebookIcon,
  GithubIcon,
  InstagramIcon,
  PencilIcon,
  TwitterIcon,
} from "lucide-react";
import Link from "next/link";
interface MenuItemProps {
  user: any;
}

const SocialMediaIcon = ({ user }: MenuItemProps) => {
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [updatedText, setUpdatedText] = useState<string>("");

  const userLink = user.socialMediaLinks
  const socialMediaLinks = [
    {
      title: "Facebook",
      icon: FacebookIcon,
      url: userLink?.facebook ? userLink?.facebook  : "",
    },
    {
      title: "Twitter",
      icon: TwitterIcon,
      url: userLink?.twitter ? userLink?.twitter  : "",
    },
    {
      title: "Discord",
      icon: TwitterIcon,
      url: userLink?.discord ? userLink?.discord  : "",

    },
    {
      title: "Instagram",
      icon: InstagramIcon,
      url: userLink?.instagram ? userLink?.instagram  : "",
    },
    {
      title: "Github",
      icon: GithubIcon,
      url: userLink?.github ? userLink?.github  : "",
    },
  ];

  const handleEdit = (index: number, initialText: string) => {
    setEditingIndex(index);
    setUpdatedText(initialText);
  };

  const handleUpdate = (index: number) => {
    if (editingIndex !== null) {
      // Perform the update logic here, e.g., update state or send to backend
      setEditingIndex(null);
    }
  };

  return (
    <>
      <div className="bg-card rounded-xl px-4 py-10 mt-4">
        <div className=" mb-8 w-full ">
          <h2 className="px-2 text-2xl font-bold text-navy-700 dark:text-white">
            Social Media Link
          </h2>
        </div>
        {/* Cards */}
        <div className="grid grid-cols-3 gap-3">
          {socialMediaLinks?.map((link, index) => {
            const IconComponent = link.icon;
            return (
              <div
                key={index}
                className="flex justify-between rounded-2xl bg-clip-border px-3 py-4 shadow-shadow-500 dark:!bg-navy-700 dark:shadow-none transition ease-in-out delay-150 hover:border-slate-400 hover:-translate-y-1 hover:scale-100 duration-300 bg-[#FFFFFF0F]"
              >
                <div className="flex flex-col items-start justify-center w-full">
                  <div className="flex w-full items-center">
                    <IconComponent className="w-6 h-6 mr-2" />
                    {editingIndex === index ? (
                      <input
                        type="text"
                        value={updatedText}
                        onChange={(e) => setUpdatedText(e.target.value)}
                        onBlur={() => handleUpdate(index)}
                        className="bg-transparent w-full mt-1"
                      />
                    ) : (
                      <Link
                        href={link.url}
                        className="text-base font-medium text-slate-400"
                      >
                        {link.title}
                      </Link>
                    )}
                  </div>
                </div>
                <PencilIcon
                  className="w-4 cursor-pointer"
                  onClick={() => handleEdit(index, link.url)}
                />
              </div>
            );
          })}
        </div>
      </div>
    </>
  );
};
export default SocialMediaIcon;
