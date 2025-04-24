"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import Pusher from "pusher-js";
import NotificationList from "./notificationList";

interface Notification {
  id: string;
  message: string;
  link?: string;
  read: boolean;
  createdAt: string;
}

const NotificationBell = () => {
  const [count, setCount] = useState(0);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [userId, setUserId] = useState<string | null>(null);
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const fetchNotifications = async () => {
    if (!userId) return;

    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_SERVER_URL}/api/notifications/my-notifications?limit=10`
      );
      if (!res.ok) throw new Error("Notification fetch failed");

      const data = await res.json();
      const docs = Array.isArray(data?.docs) ? data.docs : [];
      setNotifications(docs);
      setCount(docs.filter((n) => !n.read).length);
    } catch (err) {
      console.error("❌ Error fetching notifications:", err);
    }
  };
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

  const markAsRead = async (id: string) => {
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_SERVER_URL}/api/notifications/markRead/${id}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          // body: JSON.stringify({ read: true }),
          credentials: "include",
        }
      );

      if (!res.ok) throw new Error("Failed to mark as read");

      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, read: true } : n))
      );
      setCount((prev) => Math.max(prev - 1, 0));
    } catch (err) {
      console.error("❌ Error marking notification as read:", err);
    }
  };
  useEffect(() => {
    fetchUserData();
  }, []);
  useEffect(() => {
    if (!userId) {
      console.warn("No userId found, skipping Pusher subscription");
      return;
    }
    fetchNotifications();
    const timeout = setTimeout(() => {
      // Check for required env vars
      if (
        !process.env.NEXT_PUBLIC_PUSHER_KEY ||
        !process.env.NEXT_PUBLIC_PUSHER_CLUSTER
      ) {
        console.error("Missing Pusher env vars");
        return;
      }

      // Log for debugging
      const channelName = `my-channel-${userId}`;
      console.log("📡 Subscribing to:", channelName);

      // Initialize Pusher
      const pusher = new Pusher(process.env.NEXT_PUBLIC_PUSHER_KEY!, {
        cluster: process.env.NEXT_PUBLIC_PUSHER_CLUSTER!,
        enabledTransports: ["ws", "wss"],
      });

      // Subscribe to user-specific channel
      const channel = pusher.subscribe(channelName);

      // Bind to event
      channel.bind("new-notification", (data: any) => {
        console.log("📨 Notification received:", data);
        setNotifications((prev) => [data, ...prev]);
        setCount((prev) => prev + 1);
      });

      // Cleanup
      return () => {
        channel.unbind_all();
        channel.unsubscribe();
      };
    }, 100);
    return () => clearTimeout(timeout);
  }, [userId]);

  return (
    <div
      className="relative"
      onMouseEnter={() => setDropdownOpen(true)}
      onMouseLeave={() => setDropdownOpen(false)}
    >
      <Link href="/notifications" className="relative text-xl">
        🔔
        {count > 0 && (
          <span className="absolute -top-1 -right-1 bg-red-500 text-white px-2 rounded-full text-xs">
            {count}
          </span>
        )}
      </Link>

      {dropdownOpen && (
        <div className="absolute right-0 mt-2 w-80 bg-white shadow-xl rounded-lg z-50 max-h-96 overflow-y-auto">
          {notifications.length === 0 ? (
            <div className="p-4 text-center text-gray-500">
              No notifications
            </div>
          ) : (
            // notifications.map((notif) =>
            //   notif?.id && notif?.message ? (
            //     <div
            //       key={notif.id}
            //       onClick={() => markAsRead(notif.id)}
            //       className={`border-b px-4 py-2 hover:bg-gray-100 cursor-pointer ${
            //         notif.read ? "bg-white" : "bg-blue-50"
            //       }`}
            //     >
            //       <Link
            //         href={notif.link || "#"}
            //         className="flex items-start gap-2"
            //       >
            //         {!notif.read && (
            //           <span className="h-2 w-2 mt-2 bg-green-500 rounded-full" />
            //         )}
            //         <div>
            //           <div className="text-sm text-gray-800">
            //             {notif.message}
            //           </div>
            //           <div className="text-xs text-gray-400">
            //             {new Date(notif.createdAt).toLocaleString()}
            //           </div>
            //         </div>
            //       </Link>
            //     </div>
            //   ) : null
            // )
            notifications.map((notif) => (
              <NotificationList
                key={notif.id}
                notif={notif}
                onClick={() => markAsRead(notif.id)}
              />
            ))
          )}
        </div>
      )}
    </div>
  );
};

export default NotificationBell;
