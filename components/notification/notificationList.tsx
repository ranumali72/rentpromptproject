// components/NotificationItem.tsx
"use client";

import Link from "next/link";
import Image from "next/image";
import { capitalizeFirstLetter } from "@/lib/capitalizeFirstLetter";

const NotificationList = ({
  notif,
  onClick,
}: {
  notif: any;
  onClick?: () => void;
}) => {
  return (
    <div
      key={notif?.id}
      onClick={onClick}
      className={`flex gap-2 border-b px-4 py-3  hover:shadow-md cursor-pointer scrollbar-hide  transition-all duration-200 ${
        notif?.read === true
          ? "text-white"
          : "text-white"
      }`}
    >
      {notif.sender.userName ? (
        <Link
          prefetch={true}
          href={`/users/${notif.sender.userName || "#"}`}
          className="flex items-start gap-3"
        >
          {/* Sender Image */}
          <div className="relative flex-shrink-0 w-10 h-10">
            {/* Sender Image */}
            <Image
              src={
                notif.sender?.profileImage ||
                "https://pub-9991e1a416ba46d0a4bef06e046435a1.r2.dev/placeholder-09.webp"
              }
              alt="Sender"
              width={40}
              height={40}
              className="w-10 h-10 rounded-full object-cover card-border"
            />

            {/* Green dot (top-right corner) */}
            {!notif.read && (
              <span className="absolute top-0 right-0 h-3 w-3 bg-green-400 border-2 border-white rounded-full animate-pulse" />
            )}
          </div>
        </Link>
      ) : (
        <div className="relative flex-shrink-0 w-10 h-10">
          {/* Sender Image */}
          <Image
            src={
              notif.sender?.profileImage ||
              `https://pub-9991e1a416ba46d0a4bef06e046435a1.r2.dev/placeholder-09.webp`
            }
            alt="Sender"
            width={40}
            height={40}
            className="w-10 h-10 rounded-full object-cover border card-border"
          />

          {/* Green dot (top-right corner) */}
          {!notif.read && (
            <span className="absolute top-0 right-0 h-3 w-3 bg-green-400 border-2 card-border rounded-full animate-pulse" />
          )}
        </div>
      )}

      <Link
        prefetch={true}
        href={notif.link || "#"}
        className="flex items-start gap-3"
        target={notif.link?.includes('/bounties/') || notif.link?.includes('rentprompts.ai') ? "_blank" : undefined}
        rel={notif.link?.includes('/bounties/') || notif.link?.includes('rentprompts.ai') ? "noopener noreferrer" : undefined}
      >
        <div className="flex-grow">
          <div
            className={`text-sm font-medium line-clamp-3 break-all ${
              notif?.read ? "text-muted-foreground" : "text-muted-foreground"
            }`}
          >
            {/* {notif?.sender?.userName && (
              <Link
                prefetch={true}
                href={`/users/${notif.sender.userName || "#"}`}
                className="font-semibold"
              >
                <span className="first-letter:font-bold mr-1">
                  {capitalizeFirstLetter(notif?.sender?.userName)}
                </span>
              </Link>
            )} */}
            {notif.message.includes("has been REJECTED") ||
            notif.message.includes("has been rejected")
              ? notif.message.replace(/Reason:.*/, "").trim() +
                " Click here to see the reason."
              : notif.message}
          </div>
          <div
            className={`text-xs mt-1 ${
              notif?.read ? "text-indigo-600" : "text-white"
            }`}
          >
            {new Date(notif.createdAt).toLocaleString()}
          </div>
        </div>
      </Link>
    </div>
  );
};

export default NotificationList;
