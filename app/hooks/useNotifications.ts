"use client";

import Pusher from "pusher-js";
import { useEffect, useRef, useState } from "react";

export interface Notification {
  id: string;
  message: string;
  link?: string;
  read: boolean;
  sender: any;
  createdAt: string;
}

export const useNotifications = () => {
  const hasFetchedRef = useRef(false); 
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [userId, setUserId] = useState<string | null>(null);
  const [unreadCount, setUnreadCount] = useState(0);
  const [count, setCount] = useState(unreadCount);
  const [totalPages, setTotalPages] = useState(1);
  const [currentPage, setCurrentPage] = useState(1);
  const [readCount, setReadCount] = useState(0);
  const [filter, setFilter] = useState<"all" | "read" | "unread">("all");
  const [loading, setLoading] = useState(false);


  const fetchNotifications = async (page = currentPage, selectedFilter = filter) => {
  if (!userId) return;
  setLoading(true);
  try {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/notifications/my-notifications?page=${page}&limit=20&filter=${selectedFilter}`,
      { credentials: "include" }
    );
    if (!res.ok) throw new Error("Notification fetch failed");

    const data = await res.json();
    const docs = Array.isArray(data?.docs) ? data.docs : [];

    setNotifications(docs);
    setUnreadCount(data.unreadCount?.totalDocs || 0);
    setTotalPages(data.totalPages || 1);
    setReadCount(data.readCount?.totalDocs || 0);
  } catch (err) {
    console.error("❌ Error fetching notifications:", err);
  } finally {
    setLoading(false);
  }
};


  const markAsRead = async (id: string) => {
    try {
      setNotifications((prev) =>
        prev.map((n) => {
          if (n.id === id && !n.read) {
            // Only decrease count if it was unread
            setUnreadCount((prevCount) => Math.max(prevCount - 1, 0));
            return { ...n, read: true };
          }
          return n;
        })
      );
      await fetch(
        `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/notifications/markRead/${id}`,
        { method: "PATCH", credentials: "include" }
      );
    } catch (err) {
      console.error("Error marking as read:", err);
    }
  };

  useEffect(() => {
      const fetchUserData = async () => {
    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/users/meapi`, { credentials: 'include'}
      );
      const data = await response.json();
      setUserId(data?.data?.id);
    } catch (err) {
      console.error("Error fetching user data:", err);
    }
  };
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
      // console.log("📡 Subscribing to:", channelName);

      // Initialize Pusher
      const pusher = new Pusher(process.env.NEXT_PUBLIC_PUSHER_KEY!, {
        cluster: process.env.NEXT_PUBLIC_PUSHER_CLUSTER!,
        enabledTransports: ["ws", "wss"],
      });

      // Subscribe to user-specific channel
      const channel = pusher.subscribe(channelName);

      // Bind to event
      channel.bind("new-notification", (data: any) => {
        // console.log("📨 Notification received:", data);
        setNotifications((prev) => [data, ...prev]);
        setCount((prev) => prev + 1);
        setUnreadCount((prev) => prev + 1);
      });

      // Cleanup
      return () => {
        channel.unbind_all();
        channel.unsubscribe();
      };
    }, 100);
    return () => clearTimeout(timeout);
  }, [userId]);

   const loadNotifications = () => {
    hasFetchedRef.current = false;
    fetchNotifications(currentPage, filter);
  };
  const changePage = (newPage: number) => {
  if (newPage >= 1 && newPage <= totalPages) {
    setCurrentPage(newPage); // this triggers useEffect → fetchNotifications
  }
};

  const changeFilter = (tab: "all" | "unread" | "read") => {
    setFilter(tab);
    setCurrentPage(1);
  };

  useEffect(() => {
    setLoading(true);
  if (userId) {
    fetchNotifications(currentPage, filter);
  }
}, [userId, filter, currentPage]);

  return {
    notifications,
    unreadCount,
    markAsRead,
    totalPages,
    currentPage,
    userId,
    filter,
    changePage,
    changeFilter,
    readCount,
    setUnreadCount,
    loadNotifications,
    count,
    loading
  };
};
