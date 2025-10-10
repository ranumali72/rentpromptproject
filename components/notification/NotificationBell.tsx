"use client";

import { useState } from "react";
import Link from "next/link";
import NotificationList from "./notificationList";
import { BellRing } from "lucide-react";
import { useNotificationContext } from "@/app/context/NotificationContext";

const NotificationBell = () => {
 const { notifications, unreadCount, markAsRead, loadNotifications } = useNotificationContext();
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const handleOpen = () => {
    setDropdownOpen(true);
    loadNotifications();
  };
  return (
    <div
      className="relative"
      onMouseEnter={handleOpen}
      onMouseLeave={() => setDropdownOpen(false)}
    >
      <Link
        prefetch={true}
        href="/notifications"
        className="relative flex items-center justify-center"
      >
        <div className="p-2 rounded-full text-white hover:bg-gray-100  hover:text-gray-900 transition-colors duration-200">
          <BellRing className="h-5 w-5 " strokeWidth={1.5} />
          {unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 bg-red-500 text-white px-1.5 py-0.5 rounded-full text-xs font-medium min-w-[18px] flex items-center justify-center">
              {unreadCount >= 10 ? "10+" : unreadCount}
            </span>
          )}
        </div>
      </Link>

    {dropdownOpen && (
  <div className="fixed sm:absolute right-0 sm:right-0 left-1/2 sm:left-auto -translate-x-1/2 sm:translate-x-0 w-80 scrollbar-hide sm:w-60 bg-gradient-to-br from-indigo-950 via-indigo-900 to-indigo-950 shadow-xl rounded-lg z-50 max-h-[80vh] sm:max-h-96 overflow-y-auto border border-gray-100">
    <div className="sticky top-0 bg-gradient-to-br from-indigo-950 via-indigo-900 to-indigo-950 px-4 py-2 border-b border-gray-100 font-medium text-white z-10">
      Notifications
    </div>
    {notifications.map((notif, index) => (
      <div key={index}>
        <NotificationList
          key={notif.id}
          notif={notif}
          onClick={() => markAsRead(notif.id)}
        />
      </div>
    ))}
  </div>
)}
    </div>
  );
};

export default NotificationBell;
