"use client";
import { useNotifications } from "@/app/hooks/useNotifications";
import NotificationList from "@/components/notification/notificationList";
import Container from "@/components/ui/container";
import { BellRing, CheckCheck, ChevronLeft, ChevronRight, Loader2 } from "lucide-react";
import React from "react";
import { useUser } from "@/app/context/UserContext";

export default function Notification() {
  const {
    notifications,
    markAsRead,
    unreadCount,
    totalPages,
    currentPage,
    filter,
    changePage,
    changeFilter,
    readCount,
    count,
    loading,
  } = useNotifications();

  const markAllAsRead = () => {
    notifications.forEach((notif) => {
      if (!notif.read) {
        markAsRead(notif.id);
      }
    });
  };

  const { user, isLoadingUser } = useUser();

  if (isLoadingUser) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen">
        <Container>
          <div className="max-w-5xl mx-auto pt-20 px-4">
            <div className="flex justify-between items-center mb-6">
              <div className="flex items-center gap-3">
                <BellRing className="h-7 w-7 text-white" strokeWidth={1.5} />
                <h1 className="text-2xl font-bold text-gray-100">
                  Notifications
                </h1>
              </div>
            </div>
          </div>
        </Container>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <Container>
        <div className="max-w-5xl mx-auto pt-20 px-4">
          <div className="flex justify-between items-center mb-6">
            <div className="flex items-center gap-3">
              <BellRing className="h-7 w-7 text-white" strokeWidth={1.5} />
              <h1 className="text-2xl font-bold text-gray-100">
                Notifications
              </h1>
            </div>

            {unreadCount > 0 && (
              <button
                onClick={markAllAsRead}
                className="flex items-center gap-1 text-sm font-medium text-white hover:text-gray-100 transition-colors"
              >
                <CheckCheck size={16} />
                Mark all as read
              </button>
            )}
          </div>

          <div className=" rounded-xl shadow-lg overflow-hidden border card-border min-h-[80vh] md:min-h-[50vh]">
            <div className="flex border-b card-border">
              {["all", "unread", "read"].map((tab) => (
                <button
                  key={tab}
                  onClick={() => changeFilter(tab as "all" | "unread" | "read")}
                  className={`flex-1 card-border bg-card text-card-foreground py-3 px-4 text-sm font-medium transition-colors ${
                    filter === tab
                      ? "bg-indigo-900 text-white"
                      : "text-white hover:bg-indigo-900"
                  }`}
                >
                  {tab.charAt(0).toUpperCase() + tab.slice(1)} (
                  {tab === "all"
                    ? unreadCount + readCount
                    : tab === "unread"
                    ? unreadCount
                    : readCount}
                  )
                </button>
              ))}
            </div>

            <div className="divide-y divide-indigo-100">
              {loading ? (
                // Skeleton
                <div className="p-4 space-y-5">
                  {[...Array(9)].map((_, i) => (
                    <div
                      key={i}
                      className="flex items-center gap-3 animate-pulse"
                    >
                      <div className="w-10 h-10 rounded-full bg-indigo-500/30 relative overflow-hidden">
                        <div className="absolute inset-0 -translate-x-full animate-[shimmer_2s_infinite] bg-gradient-to-r from-transparent via-white/40 to-transparent" />
                      </div>
                      <div className="flex-1 space-y-2">
                        <div className="h-4 w-3/4 rounded bg-indigo-500/30 relative overflow-hidden">
                          <div className="absolute inset-0 -translate-x-full animate-[shimmer_2s_infinite] bg-gradient-to-r from-transparent via-white/40 to-transparent" />
                        </div>
                        <div className="h-3 w-1/2 rounded bg-indigo-500/30 relative overflow-hidden">
                          <div className="absolute inset-0 -translate-x-full animate-[shimmer_2s_infinite] bg-gradient-to-r from-transparent via-white/40 to-transparent" />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : notifications.length === 0 ? (
                // Empty State
                <div className="flex flex-col justify-center items-center h-[400px] text-center">
                  <BellRing
                    className="h-12 w-12 text-indigo-200 mx-auto mb-3"
                    strokeWidth={1.5}
                  />
                  <p className="text-lg font-medium text-indigo-900 mb-1">
                    No {filter !== "all" ? filter : ""} notifications
                  </p>
                  <p className="text-sm text-indigo-700">
                    {filter === "all"
                      ? "You don't have any notifications yet"
                      : filter === "unread"
                      ? "You've read all your notifications"
                      : "You don't have any read notifications"}
                  </p>
                </div>
              ) : (
                // Notifications
                <>
                  {notifications.map((notif) => (
                    <div key={notif.id}>
                      <NotificationList
                        notif={notif}
                        onClick={() => markAsRead(notif.id)}
                      />
                    </div>
                  ))}

                  {totalPages > 1 && (
                    <div className="flex justify-between items-center p-4 border-t card-border">
                      <button
                        onClick={() => changePage(currentPage - 1)}
                        disabled={currentPage === 1}
                        className={`flex items-center gap-1 text-sm font-medium ${
                          currentPage === 1
                            ? "text-indigo-400 cursor-not-allowed"
                            : "text-white hover:text-indigo-200 cursor-pointer"
                        }`}
                      >
                        <ChevronLeft size={16} /> Previous
                      </button>

                      <div className="text-white text-sm">
                        Page {currentPage} of {totalPages}
                      </div>

                      <button
                        onClick={() => changePage(currentPage + 1)}
                        disabled={currentPage === totalPages}
                        className={`flex items-center gap-1 text-sm font-medium ${
                          currentPage === totalPages
                            ? "text-indigo-400 cursor-not-allowed"
                            : "text-white hover:text-indigo-200 cursor-pointer"
                        }`}
                      >
                        Next <ChevronRight size={16} />
                      </button>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>

          {notifications.length > 0 && (
            <p className="text-xs text-center text-indigo-400 mt-4">
              Notifications are automatically cleared after 30 days
            </p>
          )}
        </div>
      </Container>
    </div>
  );
}
