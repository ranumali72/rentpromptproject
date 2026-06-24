// components/NotificationItem.tsx
"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";

const NotificationList = ({
  notif,
  onClick,
}: {
  notif: any;
  onClick?: () => void;
}) => {
  const router = useRouter();

  const hasValidLink = notif.link && notif.link !== "#" && notif.link.trim() !== "";
  const isExternal =
    notif.link?.includes("/bounties/") || notif.link?.includes("rentprompts.ai");

  const handleClick = () => {
    if (onClick) onClick();
    if (!hasValidLink) return;
    if (isExternal) {
      window.open(notif.link, "_blank", "noopener,noreferrer");
    } else {
      router.push(notif.link);
    }
  };

  return (
    <div
      key={notif?.id}
      onClick={handleClick}
      className={`flex gap-2 border-b px-2 py-3 hover:shadow-md cursor-pointer scrollbar-hide transition-all duration-200 text-white`}
    >
      {/* Sender avatar — stops propagation so clicking avatar goes to profile, not notif link */}
      {notif.sender.userName ? (
        <Link
          prefetch={true}
          href={`/users/${notif.sender.userName || "#"}`}
          className="flex items-start gap-3"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="relative flex-shrink-0 w-10 h-10">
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
            {!notif.read && (
              <span className="absolute top-0 right-0 h-3 w-3 bg-green-400 border-2 border-white rounded-full animate-pulse" />
            )}
          </div>
        </Link>
      ) : (
        <div className="relative flex-shrink-0 w-10 h-10">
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
          {!notif.read && (
            <span className="absolute top-0 right-0 h-3 w-3 bg-green-400 border-2 card-border rounded-full animate-pulse" />
          )}
        </div>
      )}

      {/* Notification content */}
      <div className="flex-grow flex items-start gap-3">
        <div className="flex-grow">
          <div
            className={`text-sm font-medium line-clamp-3 break-all ${
              notif?.read ? "text-muted-foreground" : "text-muted-foreground"
            }`}
          >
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
      </div>
    </div>
  );
};

export default NotificationList;
