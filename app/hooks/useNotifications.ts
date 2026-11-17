"use client";

import type Pusher from "pusher-js";
import { useEffect, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";

export interface Notification {
  id: string;
  message: string;
  link?: string;
  read: boolean;
  sender: any;
  createdAt: string;
  /** Latest people in a grouped notification, newest first: { id, userName, avatar }. */
  actors?: { id?: string; userName?: string; avatar?: string }[];
  /** Thumbnail of the item the notification is about. */
  image?: string;
}

// This hook is mounted twice for a logged-in visitor (the app-wide
// NotificationProvider in components/Providers.tsx and the header bell's own
// provider), and each instance used to fetch on mount from two effects — four
// identical requests per page load. Going through React Query's fetchQuery
// with staleTime 0 keeps "every call gets fresh data" but lets concurrent
// callers share the one in-flight request.
async function requestNotifications(page: number, selectedFilter: string) {
  const res = await fetch(
    `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/notifications/my-notifications?page=${page}&limit=20&filter=${selectedFilter}`,
    { credentials: "include" }
  );
  if (!res.ok) throw new Error("Notification fetch failed");
  return res.json();
}

// One Pusher connection per tab, shared by every useNotifications instance
// (previously each instance opened its own websocket). pusher-js is loaded on
// demand so it stays out of the bundle every visitor downloads — it is only
// needed once a signed-in user is known.
let pusherClient: Promise<Pusher> | null = null;
function getPusherClient(): Promise<Pusher> {
  if (!pusherClient) {
    pusherClient = import("pusher-js").then(
      ({ default: PusherClient }) =>
        new PusherClient(process.env.NEXT_PUBLIC_PUSHER_KEY!, {
          cluster: process.env.NEXT_PUBLIC_PUSHER_CLUSTER!,
          enabledTransports: ["ws", "wss"],
        })
    );
    // A failed chunk load must not poison every later attempt.
    pusherClient.catch(() => {
      pusherClient = null;
    });
  }
  return pusherClient;
}

export const useNotifications = (externalUserId?: string | null) => {
  const queryClient = useQueryClient();
  const hasFetchedRef = useRef(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [userId, setUserId] = useState<string | null>(externalUserId ?? null);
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
    const data = await queryClient.fetchQuery({
      queryKey: ["my-notifications", userId, page, selectedFilter],
      queryFn: () => requestNotifications(page, selectedFilter),
      staleTime: 0,
    });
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
    if (!id) return;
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

  // Sync userId when externalUserId changes (login / logout)
  useEffect(() => {
    setUserId(externalUserId ?? null);
  }, [externalUserId]);

  useEffect(() => {
    // Logged-out visitors have no notifications to subscribe to.
    // (The initial list is fetched by the [userId, filter, currentPage] effect below.)
    if (!userId) return;
    let disposed = false;
    let unbind: (() => void) | undefined;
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

      const onNotification = (data: any) => {
        // Pushed events carried only `notificationId` (older backends still do), so the list's
        // `id` key and mark-as-read were undefined for anything that arrived live.
        const incoming: Notification = {
          ...data,
          id: String(data?.id ?? data?.notificationId ?? ""),
          read: false,
        };
        // Grouped notifications ("@a, @b and 5 others liked…") are updated in place on the
        // server: replace the existing row and move it to the top instead of duplicating it.
        setNotifications((prev) => [
          incoming,
          ...prev.filter((n) => !incoming.id || n.id !== incoming.id),
        ]);
        // An in-place update of an already-unread group is not a new unread notification.
        if (!data?.isUpdate) {
          setCount((prev) => prev + 1);
          setUnreadCount((prev) => prev + 1);
        }
      };

      getPusherClient()
        .then((pusher) => {
          if (disposed) return;
          // Subscribe to user-specific channel (returns the existing channel
          // when another instance already subscribed to it)
          const channel = pusher.subscribe(channelName);
          // Bind to event
          channel.bind("new-notification", onNotification);
          unbind = () => channel.unbind("new-notification", onNotification);
        })
        .catch((err) => console.error("Pusher failed to load:", err));
    }, 100);
    return () => {
      disposed = true;
      clearTimeout(timeout);
      unbind?.();
    };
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
