"use client";

import { useEffect, useState } from "react";
import io from "socket.io-client";
import Link from "next/link";

// const socket = io("http://localhost:3000");

export default function NotificationList() {
  const [notifications, setNotifications] = useState<any[]>([]);

  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        const res = await fetch(`/api/notifications/my-notifications?ts=${Date.now()}`);
        const data = await res.json();
        setNotifications(data.docs);
        console.log("data.notifications", data.docs);
      } catch (err) {
        console.error("Failed to fetch notifications:", err);
      }
    };

    fetchNotifications();
  }, []);

  return (
    <div className="mt-[100px] bg-white shadow-md rounded-md  z-10 right-0">
      {notifications.map((n) => (
        <Link
          key={n.id}
          href={n.link || "#"}
          className="block px-4 py-2 text-sm hover:bg-gray-100 border-b text-black"
        >
          {n.message}
        </Link>
      ))}
      {notifications.length === 0 && (
        <div className="px-4 py-2 text-sm text-gray-500">No notifications</div>
      )}
    </div>
  );
}
