"use client"
import { useNotifications } from "@/app/hooks/useNotifications";
import NotificationList from "@/components/notification/notificationList";
import Container from "@/components/ui/container";
import { BellRing, CheckCheck, ChevronLeft, ChevronRight } from "lucide-react";
import React, { useState } from "react";

export default function Notification() {
  const { notifications, markAsRead } = useNotifications();
  const [filter, setFilter] = useState<"all" | "unread" | "read">("all");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;
  
  const unreadCount = notifications.filter(n => !n.read).length;
  const readCount = notifications.filter(n => n.read).length;
  
  const filteredNotifications = notifications.filter(n => {
    if (filter === "all") return true;
    if (filter === "unread") return !n.read;
    if (filter === "read") return n.read;
    return true;
  });

  // Calculate pagination values
  const totalPages = Math.ceil(filteredNotifications.length / itemsPerPage);
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredNotifications.slice(indexOfFirstItem, indexOfLastItem);

  // Handle page navigation
  const goToNextPage = () => {
    if (currentPage < totalPages) {
      setCurrentPage(currentPage + 1);
    }
  };

  const goToPreviousPage = () => {
    if (currentPage > 1) {
      setCurrentPage(currentPage - 1);
    }
  };

  // Reset to page 1 when filter changes
  const handleFilterChange = (newFilter: "all" | "unread" | "read") => {
    setFilter(newFilter);
    setCurrentPage(1);
  };

  const markAllAsRead = () => {
    notifications.forEach(notif => {
      if (!notif.read) {
        markAsRead(notif.id);
      }
    });
  };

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
          
          <div className="bg-indigo-700 rounded-xl shadow-lg overflow-hidden border border-indigo-100 min-h-[80vh] md:min-h-[50vh]">
            <div className="flex border-b border-indigo-100">
              <button
                onClick={() => handleFilterChange("all")}
                className={`flex-1 py-3 px-4 text-sm font-medium transition-colors ${
                  filter === "all"
                    ? "bg-indigo-600 text-white"
                    : "text-white hover:bg-indigo-600"
                }`}
              >
                All ({notifications.length})
              </button>
              <button
                onClick={() => handleFilterChange("unread")}
                className={`flex-1 py-3 px-4 text-sm font-medium transition-colors ${
                  filter === "unread"
                    ? "bg-indigo-600 text-white"
                    : "text-white hover:bg-indigo-600"
                }`}
              >
                Unread ({unreadCount})
              </button>
              <button
                onClick={() => handleFilterChange("read")}
                className={`flex-1 py-3 px-4 text-sm font-medium transition-colors ${
                  filter === "read"
                    ? "bg-indigo-600 text-white"
                    : "text-white hover:bg-indigo-600"
                }`}
              >
                Read ({readCount})
              </button>
            </div>
            
            <div className="divide-y divide-indigo-100">
              {filteredNotifications.length === 0 ? (
                <div className="p-8 text-center">
                  <BellRing className="h-12 w-12 text-indigo-200 mx-auto mb-3" strokeWidth={1.5} />
                  <p className="text-lg font-medium text-indigo-900 mb-1">
                    No {filter !== "all" ? filter : ""} notifications
                  </p>
                  <p className="text-sm text-indigo-500">
                    {filter === "all" 
                      ? "You don't have any notifications yet" 
                      : filter === "unread" 
                        ? "You've read all your notifications" 
                        : "You don't have any read notifications"}
                  </p>
                </div>
              ) : (
                <>
                  {currentItems.map((notif) => (
                    <NotificationList
                      key={notif.id}
                      notif={notif}
                      onClick={() => markAsRead(notif.id)}
                    />
                  ))}
                  
                  {/* Pagination Controls */}
                  {totalPages > 1 && (
                    <div className="flex justify-between items-center p-4 border-t border-indigo-600">
                      <button 
                        onClick={goToPreviousPage} 
                        disabled={currentPage === 1}
                        className={`flex items-center gap-1 text-sm font-medium ${currentPage === 1 ? 'text-indigo-400 cursor-not-allowed' : 'text-white hover:text-indigo-200 cursor-pointer'}`}
                      >
                        <ChevronLeft size={16} />
                        Previous
                      </button>
                      
                      <div className="text-white text-sm">
                        Page {currentPage} of {totalPages}
                      </div>
                      
                      <button 
                        onClick={goToNextPage} 
                        disabled={currentPage === totalPages}
                        className={`flex items-center gap-1 text-sm font-medium ${currentPage === totalPages ? 'text-indigo-400 cursor-not-allowed' : 'text-white hover:text-indigo-200 cursor-pointer'}`}
                      >
                        Next
                        <ChevronRight size={16} />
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
