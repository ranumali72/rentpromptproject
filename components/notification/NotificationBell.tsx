"use client";

import { useEffect, useState } from "react";
import io from "socket.io-client";
import Link from "next/link";
import NotificationList from "./notificationList";

// const socket = io("http://localhost:3000");

export default function NotificationBell() {
  const [notifications, setNotifications] = useState<any[]>([]);
  const [userId, setUserId] = useState<string | null>(null);
  const [open, setOpen] = useState(false);

  // Fetch logged-in user ID
  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_SERVER_URL}/api/users/meapi`,
          {
            method: "GET",
          }
        );
        if (!response.ok) {
          throw new Error("Network response was not ok");
        }
        const data = await response.json();
        // console.log("data==>", data);
        setUserId(data.data.id);
      } catch (error) {
        console.error("Error fetching user data:", error);
      }
    };
    fetchUserData();
  }, []);

  // Fetch user's existing notifications
  useEffect(() => {
    if (!userId) return;

    const fetchNotifications = async () => {
      try {
        const res = await fetch(
          `/api/notifications/my-notifications?ts=${Date.now()}?depth=0`,

        );
        const data = await res.json();
        setNotifications(data.docs);
        // console.log("data.notifications bell", data);
      } catch (err) {
        console.error("Failed to fetch notifications:", err);
      }
    };

    fetchNotifications();
  }, [userId]);

  // Live socket updates
  

  // useEffect(() => {
  //   if (!userId) return;

  //   // Join the user's room
  //   socket.emit("join", userId);

  //   // Listen for new notifications
  //   const handleNotification = (data: any) => {
  //     console.log("🔔 Received real-time notification:", data);
  //     if (data?.user === userId) {
  //       setNotifications((prev) => [data, ...prev]);
  //     }
  //   };

  //   socket.on("notification", handleNotification);

  //   return () => {
  //     socket.off("notification", handleNotification);
  //   };
  // }, [userId]);

  return (
    <div className="relative">
      <Link href="/notifications" className="relative">
        🔔
        {notifications?.length > 0 && (
          <span className="absolute -top-1 -right-1 bg-red-500 text-white px-2 rounded-full text-xs">
            {notifications.length}
          </span>
        )}
      </Link>
    </div>
  );
}
