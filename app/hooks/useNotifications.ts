
"use client";

import { useEffect, useState } from "react";

export interface Notification {
  id: string;
  message: string;
  link?: string;
  read: boolean;
  createdAt: string;
}

export const useNotifications = () => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [userId, setUserId] = useState<string | null>(null);
  const [unreadCount, setUnreadCount] = useState(0);

  const fetchUserData = async () => {
    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_SERVER_URL}/api/users/meapi`
      );
      const data = await response.json();
      setUserId(data.data.id);
    } catch (err) {
      console.error("Error fetching user data:", err);
    }
  };

  const fetchNotifications = async () => {
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_SERVER_URL}/api/notifications/my-notifications`
      );
      const data = await res.json();
      const docs = Array.isArray(data?.docs) ? data.docs : [];
      setNotifications(docs);
      setUnreadCount(docs.filter((n) => !n.read).length);
    } catch (err) {
      console.error("Error fetching notifications:", err);
    }
  };

  const markAsRead = async (id: string) => {
    try {
      await fetch(
        `${process.env.NEXT_PUBLIC_SERVER_URL}/api/notifications/markRead/${id}`,
        { method: "PATCH", credentials: "include" }
      );
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, read: true } : n))
      );
      setUnreadCount((prev) => Math.max(prev - 1, 0));
    } catch (err) {
      console.error("Error marking as read:", err);
    }
  };

  useEffect(() => {
    fetchUserData();
  }, []);

  useEffect(() => {
    if (userId) fetchNotifications();
  }, [userId]);

  return {
    notifications,
    unreadCount,
    markAsRead,
    userId,
  };
};
