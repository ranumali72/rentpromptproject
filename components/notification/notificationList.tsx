// components/NotificationItem.tsx
"use client";

import { Notification } from "../../app/hooks/useNotifications";
import Link from "next/link";

const NotificationList = ({
  notif,
  onClick,
  key,
}: {
  notif: Notification;
  onClick?: () => void;
  key?: string;
}) => {
  // if (!notif) return null;
  return (
    <div
    key={key}
      onClick={onClick}
      className={`border-b px-4 py-3 hover:bg-indigo-600 cursor-pointer transition ${
        notif?.read === true  ? "bg-indigo-300" : "bg-indigo-900"
      }`}
    >
      <Link href={notif.link || "#"} className="flex gap-2">
        {!notif.read && (
          <span className="h-2 w-2 mt-2 bg-green-500 rounded-full" />
        )}
        <div>
          <div className="text-sm font-medium text-white">
            {notif.message}
          </div>
          <div className="text-xs text-white">
            {new Date(notif.createdAt).toLocaleString()}
          </div>
        </div>
      </Link>
    </div>
  );
};
export default NotificationList