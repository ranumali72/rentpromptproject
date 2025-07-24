// components/NotificationItem.tsx
"use client";

import { Notification } from "../../app/hooks/useNotifications";
import Link from "next/link";
// import image4 from "../../../public/png/avatar/4.png";
import image4 from "../../public/png/avatar/4.png";
import Image from "next/image";

const NotificationList = ({
  notif,
  onClick,
}: {
  notif: Notification;
  onClick?: () => void;
}) => {
  return (
    <div
      key={notif?.id}
      onClick={onClick}
      className={`flex gap-2 border-b px-4 py-3 hover:bg-indigo-600 hover:shadow-md cursor-pointer transition-all duration-200 ${
        notif?.read === true
          ? "bg-indigo-600 text-white"
          : "bg-indigo-700 text-white"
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
              src={notif.sender?.profileImage || "https://pub-9991e1a416ba46d0a4bef06e046435a1.r2.dev/placeholder-09.webp"}
              alt="Sender"
              width={40}
              height={40}
              className="w-10 h-10 rounded-full object-cover border border-white"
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
            src={notif.sender?.profileImage || image4}
            alt="Sender"
            width={40}
            height={40}
            className="w-10 h-10 rounded-full object-cover border border-white"
          />

          {/* Green dot (top-right corner) */}
          {!notif.read && (
            <span className="absolute top-0 right-0 h-3 w-3 bg-green-400 border-2 border-white rounded-full animate-pulse" />
          )}
        </div>
      )}
      <Link
        prefetch={true}
        href={notif.link || "#"}
        className="flex items-start gap-3"
      >
        <div className="flex-grow">
          <div
            className={`text-sm font-medium line-clamp-3 ${notif?.read ? "text-white" : "text-white"}`}
          >
            {notif.message.includes("has been REJECTED") ||
            notif.message.includes("has been rejected")
              ? notif.message.replace(/Reason:.*/, "").trim() +
                " Click here to see the reason."
              : notif.message}
          </div>
          <div
            className={`text-xs mt-1 ${notif?.read ? "text-indigo-600" : "text-indigo-200"}`}
          >
            {new Date(notif.createdAt).toLocaleString()}
          </div>
        </div>
      </Link>
    </div>
  );
};

export default NotificationList;
