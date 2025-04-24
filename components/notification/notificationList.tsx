// components/NotificationItem.tsx
"use client";

import { Notification } from "../../app/hooks/useNotifications";
import Link from "next/link";

const NotificationList = ({
  notif,
  onClick,
}: {
  notif: Notification;
  onClick?: () => void;
}) => {
  // if (!notif) return null;
  return (
    <div
      onClick={onClick}
      className={`border-b px-4 py-3 hover:bg-gray-100 cursor-pointer transition ${
        notif?.read === true  ? "bg-white" : "bg-blue-50"
      }`}
    >
      <Link href={notif.link || "#"} className="flex gap-2">
        {!notif.read && (
          <span className="h-2 w-2 mt-2 bg-green-500 rounded-full" />
        )}
        <div>
          <div className="text-sm font-medium text-gray-800">
            {notif.message}
          </div>
          <div className="text-xs text-gray-400">
            {new Date(notif.createdAt).toLocaleString()}
          </div>
        </div>
      </Link>
    </div>
  );
};
export default NotificationList